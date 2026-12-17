export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';
export type Currency = 'INR' | 'USD';
export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';
export type FinalPaymentStatus = Exclude<PaymentStatus, 'idle' | 'processing'>;

export interface PaymentPayload {
  transactionId: string;
  cardholderName: string;
  cardNumber: string; // digits only
  expiryDate: string; // MM/YY
  cvv: string;
  amount: number;
  currency: Currency;
}

export interface Transaction {
  transactionId: string;
  amount: number;
  currency: Currency;
  status: Exclude<PaymentStatus, 'idle'>;
  timestamp: number;
  attempts: number;
  cardType: CardType;
  last4: string;
  failureReason?: string;
  reference?: string;
}

export type GatewayResult =
  | { status: 'success'; reference: string }
  | { status: 'failed'; reason: string }
  | { status: 'timeout' };

export interface FormValues {
  cardholderName: string;
  cardNumber: string; // formatted
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}
export type FormErrors = Partial<Record<keyof FormValues, string>>;