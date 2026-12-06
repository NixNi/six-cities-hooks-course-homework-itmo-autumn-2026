import {useRef} from 'react';
import {useYandexMap} from '../../hooks/use-yandex-map/use-yandex-map';
import type {City, OfferPreview} from '../../types';

interface OffersMapProps {
  city: City;
  offers: OfferPreview[];
  activeOfferId?: string | null;
}

function OffersMap({city, offers, activeOfferId = null}: OffersMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const {status, errorMessage} = useYandexMap(containerRef, city, offers, activeOfferId);

  return (
    <div className="map" ref={containerRef}>
      {status === 'error' && errorMessage && (
        <p className="map__note" role="status">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export default OffersMap;
