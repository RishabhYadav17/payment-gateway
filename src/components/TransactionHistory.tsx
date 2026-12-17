import { usePaymentStore } from '../store/paymentStore';
import { formatMoney } from '../utils/card';

export function TransactionHistory() {
  const { history, selectedId, select } = usePaymentStore();
  const selected = history.find((t) => t.transactionId === selectedId);
  return (
    <aside aria-labelledby="hist-h">
      <h2 id="hist-h">Transactions</h2>
      {history.length === 0 && <p className="meta">No payments yet. Your transactions will appear here.</p>}
      <ul className="history">
        {history.map((t) => (
          <li key={t.transactionId}>
            <button onClick={() => select(t.transactionId === selectedId ? null : t.transactionId)} aria-expanded={t.transactionId === selectedId}>
              <span className="tx-main"><strong>{formatMoney(t.amount, t.currency)}</strong><span className="tx-status">{t.status}</span></span>
              <span className="tx-sub">{t.transactionId.slice(0, 8)} - {new Date(t.timestamp).toLocaleString()}</span>
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <dl className="detail" aria-label="Transaction details">
          <dt>Transaction ID</dt><dd>{selected.transactionId}</dd>
          <dt>Status</dt><dd>{selected.status}</dd>
          <dt>Amount</dt><dd>{formatMoney(selected.amount, selected.currency)}</dd>
          <dt>Card</dt><dd>{selected.cardType} ending {selected.last4}</dd>
          <dt>Attempts</dt><dd>{selected.attempts}</dd>
          <dt>Time</dt><dd>{new Date(selected.timestamp).toLocaleString()}</dd>
          {selected.failureReason && (<><dt>Reason</dt><dd>{selected.failureReason}</dd></>)}
          {selected.reference && (<><dt>Reference</dt><dd>{selected.reference}</dd></>)}
        </dl>
      )}
    </aside>
  );
}
