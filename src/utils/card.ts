import type { CardType, Currency, FormErrors, FormValues } from '../types/payment';

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function detectCardType(num: string): CardType {
  const d = digitsOnly(num);
  if (/^3[47]/.test(d)) return 'amex';
  if (/^4/.test(d)) return 'visa';
  const two = parseInt(d.slice(0, 2), 10);
  const four = parseInt(d.slice(0, 4), 10);
  if ((two >= 51 && two <= 55) || (four >= 2221 && four <= 2720)) return 'mastercard';
  return 'unknown';
}

export function cardLength(type: CardType): number {
  return type === 'amex' ? 15 : 16;
}

export function cvvLength(type: CardType): number {
  return type === 'amex' ? 4 : 3;
}

export function formatCardNumber(v: string): string {
  const max = cardLength(detectCardType(v));
  return digitsOnly(v).slice(0, max).replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(v: string): string {
  const d = digitsOnly(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

function luhn(d: string): boolean {
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = parseInt(d[d.length - 1 - i], 10);
    if (i % 2 === 1) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
  }
  return sum % 10 === 0;
}

export function validateField(field: keyof FormValues, v: FormValues): string | undefined {
  const type = detectCardType(v.cardNumber);
  switch (field) {
    case 'cardholderName':
      if (!v.cardholderName.trim()) return 'Enter the name on the card.';
      if (!/^[A-Za-z][A-Za-z .'-]{1,49}$/.test(v.cardholderName.trim())) return 'Use letters only, 2 to 50 characters.';
      return;
    case 'cardNumber': {
      const d = digitsOnly(v.cardNumber);
      if (!d) return 'Enter the card number.';
      if (type === 'unknown') return 'Use Visa, Mastercard or Amex.';
      if (d.length !== cardLength(type)) return `Card number must have ${cardLength(type)} digits.`;
      if (!luhn(d)) return 'Card number is invalid.';
      return;
    }
    case 'expiry': {
      const m = /^(\d{2})\/(\d{2})$/.exec(v.expiry);
      if (!m) return 'Enter MM/YY.';
      const mm = +m[1], yy = 2000 + +m[2];
      if (mm < 1 || mm > 12) return 'Month must be 01 to 12.';
      const now = new Date();
      if (yy < now.getFullYear() || (yy === now.getFullYear() && mm < now.getMonth() + 1)) return 'Card has expired.';
      if (yy > now.getFullYear() + 20) return 'Expiry year is too far ahead.';
      return;
    }
    case 'cvv':
      if (!/^\d+$/.test(v.cvv) || v.cvv.length !== cvvLength(type))
        return `CVV must be ${cvvLength(type)} digits.`;
      return;
    case 'amount': {
      const n = Number(v.amount);
      if (!v.amount) return 'Enter an amount.';
      if (!/^\d+(\.\d{1,2})?$/.test(v.amount) || !(n > 0)) return 'Enter a valid amount.';
      if (n > 1_000_000) return 'Amount is too high.';
      return;
    }
    default:
      return;
  }
}

export const FIELDS: (keyof FormValues)[] = ['cardholderName', 'cardNumber', 'expiry', 'cvv', 'amount'];

export function validateAll(v: FormValues): FormErrors {
  const errors: FormErrors = {};
  for (const f of FIELDS) { const e = validateField(f, v); if (e) errors[f] = e; }
  return errors;
}

export function formatMoney(amount: number, currency: Currency): string {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}
