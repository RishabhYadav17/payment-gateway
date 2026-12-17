import type { CardType, FormErrors, FormValues } from '../types/payment';
import { CardBadge } from './CardBadge';
import { FormField } from './FormField';

interface Props {
  values: FormValues; errors: FormErrors; cardType: CardType;
  onChange: (f: keyof FormValues, v: string) => void; onBlur: (f: keyof FormValues) => void;
  disabled: boolean;
}

export function CardInput({ values, errors, cardType, onChange, onBlur, disabled }: Props) {
  const common = (f: keyof FormValues) => ({
    value: values[f], error: errors[f], disabled,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(f, e.target.value),
    onBlur: () => onBlur(f),
  });
  return (
    <>
      <FormField id="name" label="Cardholder name" autoComplete="cc-name" {...common('cardholderName')} />
      <FormField id="number" label="Card number" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242"
        adornment={<CardBadge type={cardType} />} {...common('cardNumber')} />
      <div className="row">
        <FormField id="expiry" label="Expiry (MM/YY)" inputMode="numeric" autoComplete="cc-exp" placeholder="08/29" {...common('expiry')} />
        <FormField id="cvv" label={cardType === 'amex' ? 'CVV (4 digits)' : 'CVV'} inputMode="numeric" autoComplete="cc-csc" type="password" {...common('cvv')} />
      </div>
    </>
  );
}
