import {useCallback, useEffect, useRef} from 'react';
import {VARIANT_CONFIG} from '../../const';
import type {City, Location, OfferPreview, OfferType} from '../../types';
import {usePersistentState} from '../use-persistent-state/use-persistent-state';

export const RECENT_STORAGE_KEY = `${VARIANT_CONFIG.storagePrefix}-recent`;

const EMPTY_RECENT: OfferPreview[] = [];

export interface UseRecentlyViewedResult {
  recentItems: OfferPreview[];
  addRecent: (offer: OfferPreview) => void;
  clearRecent: () => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isLocation(value: unknown): value is Location {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number' &&
    typeof value.zoom === 'number'
  );
}

function isCity(value: unknown): value is City {
  if (!isRecord(value)) {
    return false;
  }

  return typeof value.name === 'string' && value.name.length > 0 && isLocation(value.location);
}

function isOfferType(value: unknown): value is OfferType {
  return value === 'apartment' || value === 'room' || value === 'house' || value === 'hotel';
}

function isOfferPreview(value: unknown): value is OfferPreview {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    isOfferType(value.type) &&
    typeof value.price === 'number' &&
    typeof value.previewImage === 'string' &&
    isCity(value.city) &&
    isLocation(value.location) &&
    typeof value.isFavorite === 'boolean' &&
    typeof value.isPremium === 'boolean' &&
    typeof value.rating === 'number'
  );
}

function isOfferPreviewArray(value: unknown): value is OfferPreview[] {
  return Array.isArray(value) && value.every(isOfferPreview);
}

function notifyStorageSync(newValue: string | null): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.dispatchEvent(
    new StorageEvent('storage', {
      key: RECENT_STORAGE_KEY,
      newValue,
    }),
  );
}

export function useRecentlyViewed(
  maxCount: number = VARIANT_CONFIG.recentCount,
): UseRecentlyViewedResult {
  const [recentItems, setRecentItems, removeRecentItems] = usePersistentState<OfferPreview[]>(
    RECENT_STORAGE_KEY,
    EMPTY_RECENT,
    isOfferPreviewArray,
  );
  const recentItemsRef = useRef<OfferPreview[]>(recentItems);

  useEffect(() => {
    recentItemsRef.current = recentItems;
  }, [recentItems]);

  const limit = Math.max(0, maxCount);

  const addRecent = useCallback(
    (offer: OfferPreview) => {
      const next = [offer, ...recentItemsRef.current.filter((item) => item.id !== offer.id)].slice(
        0,
        limit,
      );
      recentItemsRef.current = next;
      setRecentItems(next);
      notifyStorageSync(JSON.stringify(next));
    },
    [limit, setRecentItems],
  );

  const clearRecent = useCallback(() => {
    recentItemsRef.current = EMPTY_RECENT;
    removeRecentItems();
    notifyStorageSync(null);
  }, [removeRecentItems]);

  return {recentItems: recentItems.slice(0, limit), addRecent, clearRecent};
}
