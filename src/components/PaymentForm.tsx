import { useEffect } from 'react';
import type { FormEvent } from 'react';
import { usePaymentForm } from '../hooks/usePaymentForm';
import { usePaymentStore } from '../store/paymentStore';
import { digitsOnly } from '../utils/card';
import { CardInput } from './CardInput';
import { CardPreview } from './CardPreview';
import { FormField } from './FormField';

export function PaymentForm() {
  const f = usePaymentForm();
  const submit = usePaymentStore((s) => s.submit);
  const status = usePaymentStore((s) => s.status);
  const busy = status === 'processing';

  useEffect(() => { document.getElementById('name')?.focus(); }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!f.isValid || busy) { f.touchAll(); return; }
    await submit({
      cardholderName: f.values.cardholderName.trim(), cardNumber: digitsOnly(f.values.cardNumber),
      expiryDate: f.values.expiry, cvv: f.values.cvv, amount: Number(f.values.amount), currency: f.values.currency,
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Payment form">
      <CardPreview number={f.values.cardNumber} name={f.values.cardholderName.toUpperCase()} expiry={f.values.expiry} cardType={f.cardType} />
      <CardInput values={f.values} errors={f.errors} cardType={f.cardType} onChange={f.setField} onBlur={f.blur} disabled={busy} />
      <div className="row amount-row">
        <div className="field narrow">
          <label htmlFor="currency">Currency</label>
          <select id="currency" value={f.values.currency} onChange={(e) => f.setField('currency', e.target.value)} disabled={busy}>
            <option value="INR">INR (₹)</option><option value="USD">USD ($)</option>
          </select>
        </div>
        <FormField id="amount" label="Amount" inputMode="decimal" placeholder="0.00" value={f.values.amount} error={f.errors.amount} disabled={busy}
          onChange={(e) => f.setField('amount', e.target.value)} onBlur={() => f.blur('amount')} />
      </div>
      <button type="submit" className="primary" disabled={!f.isValid || busy}>
        {f.values.amount && f.isValid ? `Pay ${f.values.currency === 'INR' ? '₹' : '$'}${f.values.amount}` : 'Pay now'}
      </button>
    </form>
  );
}
