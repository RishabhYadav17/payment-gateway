import { useMemo, useState } from 'react';
import type { FormErrors, FormValues } from '../types/payment';
import { FIELDS, detectCardType, formatCardNumber, formatExpiry, digitsOnly, validateAll, cvvLength } from '../utils/card';

const initialValues: FormValues = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

export function usePaymentForm() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({});

  const cardType = detectCardType(values.cardNumber);
  const allErrors = useMemo(() => validateAll(values), [values]);
  const isValid = Object.keys(allErrors).length === 0;
  const errors: FormErrors = {};
  FIELDS.forEach((field) => {
    if (touched[field] && allErrors[field]) errors[field] = allErrors[field];
  });

  const setField = (field: keyof FormValues, raw: string) => {
    let value = raw;
    if (field === 'cardNumber') value = formatCardNumber(raw);
    if (field === 'expiry') value = formatExpiry(raw);
    if (field === 'cvv') value = digitsOnly(raw).slice(0, cvvLength(detectCardType(values.cardNumber)));
    if (field === 'amount') value = raw.replace(/[^\d.]/g, '');
    setValues((v) => ({ ...v, [field]: value }));
    if (field !== 'currency') setTouched((t) => ({ ...t, [field]: true }));
  };

  const blur = (field: keyof FormValues) => setTouched((t) => ({ ...t, [field]: true }));
  const touchAll = () => setTouched(Object.fromEntries(FIELDS.map((f) => [f, true])));

  return { values, errors, isValid, cardType, setField, blur, touchAll };
}
