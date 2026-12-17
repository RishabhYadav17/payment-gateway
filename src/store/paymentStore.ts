import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { mockGateway } from '../services/mockGateway';
import type { FinalPaymentStatus, PaymentPayload, PaymentStatus, Transaction } from '../types/payment';
import { detectCardType } from '../utils/card';

export const MAX_ATTEMPTS = 3;
export const CLIENT_TIMEOUT_MS = 6000;

interface PaymentState {
  status: PaymentStatus;
  attempt: number;
  message: string | null;
  payload: PaymentPayload | null;
  history: Transaction[];
  selectedId: string | null;
  submit: (data: Omit<PaymentPayload, 'transactionId'>) => Promise<void>;
  retry: () => Promise<void>;
  reset: () => void;
  select: (id: string | null) => void;
}

function upsert(list: Transaction[], transaction: Transaction): Transaction[] {
  const exists = list.some((item) => item.transactionId === transaction.transactionId);
  if (!exists) return [transaction, ...list];
  return list.map((item) => item.transactionId === transaction.transactionId ? transaction : item);
}

export const usePaymentStore = create<PaymentState>()(
  persist(
    (set, get) => {
      const run = async (payload: PaymentPayload) => {
        if (get().status === 'processing') return;
        const attempt = get().attempt + 1;
        const base: Transaction = {
          transactionId: payload.transactionId, amount: payload.amount, currency: payload.currency,
          status: 'processing', timestamp: Date.now(), attempts: attempt,
          cardType: detectCardType(payload.cardNumber), last4: payload.cardNumber.slice(-4),
        };
        const finish = (
          status: FinalPaymentStatus,
          extra: { reference?: string; failureReason?: string },
          message: string | null,
        ) =>
          set((s) => ({
            status,
            message,
            history: upsert(s.history, { ...base, ...extra, status, timestamp: Date.now() }),
          }));

        set((s) => ({ status: 'processing', attempt, message: null, history: upsert(s.history, base) }));
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
        try {
          const res = await mockGateway(payload, controller.signal);
          if (res.status === 'success') finish('success', { reference: res.reference }, null);
          else if (res.status === 'failed') finish('failed', { failureReason: res.reason }, res.reason);
          else finish('timeout', { failureReason: 'Gateway timed out' }, 'The bank took too long to respond. You have not been charged.');
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError')
            finish('timeout', { failureReason: 'Gateway timed out' }, 'The bank took too long to respond. You have not been charged.');
          else finish('failed', { failureReason: 'Network error' }, 'We could not reach the payment service. Check your connection and try again.');
        } finally {
          clearTimeout(timer);
        }
      };

      return {
        status: 'idle', attempt: 0, message: null, payload: null, history: [], selectedId: null,
        submit: async (data) => {
          const payload = { ...data, transactionId: crypto.randomUUID() };
          set({ payload, attempt: 0 });
          await run(payload);
        },
        retry: async () => {
          const { payload, attempt, status } = get();
          if (!payload || attempt >= MAX_ATTEMPTS || status === 'processing' || status === 'success') return;
          await run(payload);
        },
        reset: () => set({ status: 'idle', attempt: 0, message: null, payload: null }),
        select: (id) => set({ selectedId: id }),
      };
    },
    {
      name: 'pay-history-v1',
      partialize: (s) => ({
        history: s.history.map((transaction): Transaction => (
          transaction.status === 'processing'
            ? { ...transaction, status: 'failed', failureReason: 'Interrupted' }
            : transaction
        )),
      }),
    },
  ),
);
