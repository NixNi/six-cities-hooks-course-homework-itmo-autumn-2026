import {useEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import type {City, OfferPreview} from '../../types';
import type {YandexMapEntity, YandexMapInstance, YandexMapsApi} from '../../vite-env';
import {loadYandexMaps} from './yandex-maps-loader';

export type YandexMapStatus = 'loading' | 'ready' | 'error';

export interface UseYandexMapResult {
  status: YandexMapStatus;
  errorMessage: string | null;
}

function createPinElement(isActive: boolean, title: string): HTMLSpanElement {
  const pin = document.createElement('span');
  pin.className = isActive ? 'map__pin map__pin--active' : 'map__pin';
  pin.setAttribute('aria-label', title);

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');

  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#icon-pin');

  svg.appendChild(use);
  pin.appendChild(svg);

  return pin;
}

export function useYandexMap(
  containerRef: RefObject<HTMLDivElement | null>,
  city: City,
  offers: OfferPreview[],
  activeOfferId: string | null,
  apiKey = String(import.meta.env.VITE_YANDEX_MAPS_KEY ?? ''),
): UseYandexMapResult {
  const [mapStatus, setMapStatus] = useState<YandexMapStatus>('loading');
  const [mapVersion, setMapVersion] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const apiRef = useRef<YandexMapsApi | null>(null);
  const mapRef = useRef<YandexMapInstance | null>(null);
  const markersRef = useRef<YandexMapEntity[]>([]);
  const cityRef = useRef(city);

  useEffect(() => {
    cityRef.current = city;
  }, [city]);

  const hasApiKey = apiKey.trim().length > 0;

  useEffect(() => {
    const container = containerRef.current;
    if (!hasApiKey || container === null) {
      return undefined;
    }

    let isCancelled = false;

    loadYandexMaps(apiKey)
      .then((api) => {
        if (isCancelled) {
          return;
        }

        const currentCity = cityRef.current;
        const map = new api.YMap(
          container,
          {
            location: {
              center: [currentCity.location.longitude, currentCity.location.latitude],
              zoom: currentCity.location.zoom,
            },
          },
          [new api.YMapDefaultSchemeLayer({}), new api.YMapDefaultFeaturesLayer({})],
        );

        apiRef.current = api;
        mapRef.current = map;
        setLoadError(null);
        setMapStatus('ready');
        setMapVersion((version) => version + 1);
      })
      .catch((error: unknown) => {
        if (isCancelled) {
          return;
        }

        const message =
          error instanceof Error ? error.message : 'Failed to load Yandex Maps.';
        setLoadError(message);
        setMapStatus('error');
      });

    return () => {
      isCancelled = true;
      markersRef.current = [];
      mapRef.current?.destroy();
      mapRef.current = null;
      apiRef.current = null;
    };
  }, [containerRef, hasApiKey, apiKey]);

  useEffect(() => {
    const map = mapRef.current;
    if (mapStatus !== 'ready' || mapVersion === 0 || map === null) {
      return;
    }

    map.update({
      location: {
        center: [city.location.longitude, city.location.latitude],
        zoom: city.location.zoom,
      },
    });
  }, [city, mapStatus, mapVersion]);

  useEffect(() => {
    const map = mapRef.current;
    const api = apiRef.current;
    if (mapStatus !== 'ready' || mapVersion === 0 || map === null || api === null) {
      return;
    }

    for (const marker of markersRef.current) {
      map.removeChild(marker);
    }
    markersRef.current = [];

    for (const offer of offers) {
      const markerElement = createPinElement(offer.id === activeOfferId, offer.title);
      const marker = new api.YMapMarker(
        {
          coordinates: [offer.location.longitude, offer.location.latitude],
        },
        markerElement,
      );
      map.addChild(marker);
      markersRef.current.push(marker);
    }
  }, [offers, activeOfferId, mapStatus, mapVersion]);

  if (!hasApiKey) {
    return {
      status: 'error',
      errorMessage: 'Yandex Maps API key is not configured.',
    };
  }

  return {
    status: mapStatus,
    errorMessage: loadError,
  };
}
