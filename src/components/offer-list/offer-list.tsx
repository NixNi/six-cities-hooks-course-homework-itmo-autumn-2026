import type {OfferPreview} from '../../types';
import OfferCard from '../offer-card/offer-card';

interface OfferListProps {
  offers: OfferPreview[];
  className?: string;
}

function OfferList({offers, className}: OfferListProps) {
  const gridClassName = className ? `places-grid ${className}` : 'places-grid';

  return (
    <div className={gridClassName}>
      {offers.map((offer) => (
        <OfferCard key={offer.id} offer={offer} />
      ))}
    </div>
  );
}

export default OfferList;
