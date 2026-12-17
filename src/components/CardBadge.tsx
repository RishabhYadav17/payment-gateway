import type { CardType } from '../types/payment';

const LABEL: Record<CardType, string> = { visa: 'VISA', mastercard: 'Mastercard', amex: 'AMEX', unknown: '' };

export function CardBadge({ type }: { type: CardType }) {
  if (type === 'unknown') return null;
  return <span className="badge">{LABEL[type]}</span>;
}
