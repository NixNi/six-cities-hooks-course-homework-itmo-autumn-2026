import {useCallback, useEffect, useState} from 'react';
import {H2_RETRY_DELAY_MS, MAX_NEARBY_OFFERS, VARIANT_CONFIG} from '../../const';
import {
  fetchNearbyOffersAction,
  fetchOfferAction,
  fetchOfferReviewsAction,
} from '../../store/api-actions';
import type {OfferLoadError} from '../../store/api-actions';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {clearOfferDetails, setOfferDetails} from '../../store/offer-details-slice';
import {selectOfferDetails} from '../../store/selectors';
import type {Offer, OfferPreview, Review} from '../../types';

export type OfferLoaderStatus = 'idle' | 'loading' | 'success' | 'error' | 'not-found';

export interface UseOfferLoaderResult {
  status: OfferLoaderStatus;
  offer: Offer | null;
  nearby: OfferPreview[];
  reviews: Review[];
  error: string | null;
  retry: () => void;
}

interface AbortableHandle {
  abort: () => void;
}

function isOfferLoadError(value: unknown): value is OfferLoadError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'kind' in value &&
    'message' in value &&
    typeof value.message === 'string' &&
    (value.kind === 'not-found' || value.kind === 'retryable' || value.kind === 'fatal')
  );
}

function isAbortError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  if ('name' in error && (error.name === 'AbortError' || error.name === 'CanceledError')) {
    return true;
  }
  if ('code' in error && error.code === 'ERR_CANCELED') {
    return true;
  }
  return false;
}

function getFailureInfo(error: unknown): OfferLoadError {
  if (isOfferLoadError(error)) {
    return error;
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return {kind: 'retryable', message: error.message};
  }
  return {
    kind: 'retryable',
    message: 'We could not load the data. Check your connection and try again.',
  };
}

export function useOfferLoader(
  offerId: string | undefined,
  retryDelayMs: number = H2_RETRY_DELAY_MS,
): UseOfferLoaderResult {
  const dispatch = useAppDispatch();
  const details = useAppSelector(selectOfferDetails);
  const [status, setStatus] = useState<OfferLoaderStatus>(offerId ? 'loading' : 'idle');
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  const retry = useCallback(() => {
    setError(null);
    setStatus(offerId ? 'loading' : 'idle');
    setReloadCount((prev) => prev + 1);
  }, [offerId]);

  useEffect(() => {
    if (!offerId) {
      dispatch(clearOfferDetails());
      return undefined;
    }

    let cancelled = false;
    const isCancelled = (): boolean => cancelled;
    let retryTimerId: number | null = null;
    const activePromises: AbortableHandle[] = [];

    const trackPromise = <T extends AbortableHandle>(promise: T): T => {
      activePromises.push(promise);
      return promise;
    };

    const loadOffer = async (attempt: number): Promise<void> => {
      if (isCancelled()) {
        return;
      }

      setStatus('loading');
      setError(null);

      try {
        const offerPromise = trackPromise(dispatch(fetchOfferAction(offerId)));
        const offer = await offerPromise.unwrap();

        if (isCancelled()) {
          return;
        }

        const nearbyPromise = trackPromise(dispatch(fetchNearbyOffersAction(offerId)));
        const reviewsPromise = trackPromise(dispatch(fetchOfferReviewsAction(offerId)));
        const [nearby, reviews] = await Promise.all([
          nearbyPromise.unwrap(),
          reviewsPromise.unwrap(),
        ]);

        if (isCancelled()) {
          return;
        }

        dispatch(
          setOfferDetails({
            offer,
            nearby: nearby.slice(0, MAX_NEARBY_OFFERS),
            reviews,
          }),
        );
        setStatus('success');
      } catch (caughtError) {
        if (isCancelled() || isAbortError(caughtError)) {
          return;
        }

        const failure = getFailureInfo(caughtError);
        if (failure.kind === 'not-found') {
          dispatch(clearOfferDetails());
          setStatus('not-found');
          return;
        }

        if (failure.kind === 'retryable' && attempt < VARIANT_CONFIG.maxRetries) {
          retryTimerId = window.setTimeout(() => {
            retryTimerId = null;
            void loadOffer(attempt + 1);
          }, retryDelayMs);
          return;
        }

        setError(failure.message);
        setStatus('error');
      }
    };

    void loadOffer(0);

    return () => {
      cancelled = true;
      if (retryTimerId !== null) {
        window.clearTimeout(retryTimerId);
        retryTimerId = null;
      }
      for (const promise of activePromises) {
        promise.abort();
      }
      activePromises.length = 0;
    };
  }, [dispatch, offerId, reloadCount, retryDelayMs]);

  const effectiveStatus: OfferLoaderStatus = offerId ? status : 'idle';

  return {
    status: effectiveStatus,
    offer: effectiveStatus === 'success' ? details.offer : null,
    nearby: effectiveStatus === 'success' ? details.nearby : [],
    reviews: effectiveStatus === 'success' ? details.reviews : [],
    error: effectiveStatus === 'error' ? error : null,
    retry,
  };
}
