import { useEffect, useRef } from 'react';
import { MAX_ATTEMPTS, usePaymentStore } from '../store/paymentStore';
import { formatMoney } from '../utils/card';

export function StatusScreen() {
  const { status, attempt, message, payload, retry, reset, history } = usePaymentStore();
  const headRef = useRef<HTMLHeadingElement>(null);
  const tx = history.find((t) => t.transactionId === payload?.transactionId);
  useEffect(() => { headRef.current?.focus(); }, [status]);

  if (!payload || status === 'idle') return null;
  const money = formatMoney(payload.amount, payload.currency);
  const exhausted = attempt >= MAX_ATTEMPTS;
  const copy = {
    processing: { t: 'Processing...', d: `Sending ${money}.` },
    success: { t: 'Payment complete', d: `${money} paid. Reference ${tx?.reference ?? ''}.` },
    failed: { t: 'Payment failed', d: message ?? 'Something went wrong.' },
    timeout: { t: 'Payment timed out', d: message ?? 'The bank did not respond.' },
  }[status];

  return (
    <section className="status" aria-live="polite">
      <h2 ref={headRef} tabIndex={-1}>{copy.t}</h2>
      <p>{copy.d}</p>
      {status !== 'success' && <p className="meta">Attempt {attempt} of {MAX_ATTEMPTS}</p>}
      {(status === 'failed' || status === 'timeout') && (
        <>
          {exhausted && <p className="final">No retries left. Use a different card or contact your bank.</p>}
          <div className="actions">
            <button className="primary" onClick={retry} disabled={exhausted}>{exhausted ? 'No retries left' : 'Retry payment'}</button>
            <button onClick={reset}>{exhausted ? 'Start a new payment' : 'Change details'}</button>
          </div>
        </>
      )}
      {status === 'success' && <button className="primary" onClick={reset}>Make another payment</button>}
    </section>
  );
}
