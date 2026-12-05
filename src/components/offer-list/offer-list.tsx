import type {OfferPreview} from '../../types';
import OfferCard from '../offer-card/offer-card';

interface OfferListProps {
  offers: OfferPreview[];
  className?: string;
  activeOfferId?: string | null;
  onCardHover?: (offerId: string | null) => void;
}

function OfferList({
  offers,
  className,
  activeOfferId = null,
  onCardHover,
}: OfferListProps) {
  const gridClassName = className ? `places-grid ${className}` : 'places-grid';

  return (
    <div className={gridClassName}>
      {offers.map((offer) => (
        <OfferCard
          key={offer.id}
          offer={offer}
          isActive={offer.id === activeOfferId}
          onCardHover={onCardHover}
        />
      ))}
    </div>
  );
}

export default OfferList;
