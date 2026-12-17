import { PaymentForm } from './components/PaymentForm';
import { StatusScreen } from './components/StatusScreen';
import { TransactionHistory } from './components/TransactionHistory';
import { usePaymentStore } from './store/paymentStore';

export default function App() {
  const status = usePaymentStore((s) => s.status);
  return (
    <main className="layout">
      <header><h1>Payment Gateway</h1></header>
      <div className="panel">{status === 'idle' ? <PaymentForm /> : <StatusScreen />}</div>
      <TransactionHistory />
    </main>
  );
}
