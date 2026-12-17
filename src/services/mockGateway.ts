import type { GatewayResult, PaymentPayload } from '../types/payment';

const REASONS = ['Insufficient funds', 'Card declined by issuer', 'Suspected fraud'];

export function mockGateway(payload: PaymentPayload, signal: AbortSignal): Promise<GatewayResult> {
  return new Promise((resolve, reject) => {
    const roll = Math.random();
    const delay = roll < 0.85 ? 2000 : 8000;
    if (signal.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }

    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      if (roll < 0.6) {
        resolve({
          status: 'success',
          reference: `${payload.transactionId.slice(0, 8)}-${Date.now().toString(36)}`.toUpperCase(),
        });
      } else if (roll < 0.85) {
        resolve({
          status: 'failed',
          reason: REASONS[Math.floor(Math.random() * REASONS.length)],
        });
      } else {
        resolve({ status: 'timeout' });
      }
    }, delay);

    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException('Request aborted', 'AbortError'));
    };

    signal.addEventListener('abort', abort, { once: true });
  });
}
