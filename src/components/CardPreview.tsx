import type { CardType } from '../types/payment';
import { CardBadge } from './CardBadge';

interface Props { number: string; name: string; expiry: string; cardType: CardType }

export function CardPreview({ number, name, expiry, cardType }: Props) {
  const placeholder = '•••• •••• •••• ••••';
  const shown = placeholder.split('').map((char, index) => number[index] || char).join('');
  return (
    <div className="card-preview" role="img" aria-label={`Card preview for ${name || 'cardholder'}`}>
      <div className="card-top"><CardBadge type={cardType} /></div>
      <p className="card-number">{shown}</p>
      <div className="card-bottom">
        <div><small>Cardholder</small><p>{name || 'YOUR NAME'}</p></div>
        <div><small>Expires</small><p>{expiry || 'MM/YY'}</p></div>
      </div>
    </div>
  );
}
