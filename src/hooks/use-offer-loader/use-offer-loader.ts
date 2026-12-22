import {useCallback, useEffect, useState} from 'react';
import {H2_RETRY_DELAY_MS, MAX_NEARBY_OFFERS} from '../../const';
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

    const loadOffer = async () => {
      setStatus('loading');
      setError(null);

      try {
        const offer = await dispatch(fetchOfferAction(offerId)).unwrap();
        const [nearby, reviews] = await Promise.all([
          dispatch(fetchNearbyOffersAction(offerId)).unwrap(),
          dispatch(fetchOfferReviewsAction(offerId)).unwrap(),
        ]);

        dispatch(
          setOfferDetails({
            offer,
            nearby: nearby.slice(0, MAX_NEARBY_OFFERS),
            reviews,
          }),
        );
        setStatus('success');
      } catch (caughtError) {
        const failure = getFailureInfo(caughtError);
        if (failure.kind === 'not-found') {
          dispatch(clearOfferDetails());
          setStatus('not-found');
          return;
        }
        setError(failure.message);
        setStatus('error');
      }
    };

    void loadOffer();

    return undefined;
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
