import type {LoaderFunctionArgs} from 'react-router';
import {MAX_NEARBY_OFFERS} from '../../const';
import type {AppStore} from '../../store';
import {
  fetchNearbyOffersAction,
  fetchOfferAction,
  fetchOfferReviewsAction,
} from '../../store/api-actions';
import type {OfferLoadError} from '../../store/api-actions';
import {setOfferDetails} from '../../store/offer-details-slice';
import type {Offer, OfferPreview, Review} from '../../types';

export interface OfferLoaderData {
  offer: Offer;
  nearby: OfferPreview[];
  reviews: Review[];
}

export class OfferRouteError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'OfferRouteError';
    this.status = status;
  }
}

function isOfferLoadError(error: unknown): error is OfferLoadError {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  return (
    'kind' in error &&
    'message' in error &&
    (error.kind === 'not-found' || error.kind === 'retryable' || error.kind === 'fatal') &&
    typeof error.message === 'string'
  );
}

function toOfferRouteError(error: unknown): OfferRouteError {
  if (isOfferLoadError(error)) {
    if (error.kind === 'not-found') {
      return new OfferRouteError(error.message, 404);
    }

    return new OfferRouteError(error.message, error.status ?? 500);
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return new OfferRouteError(error.message, 500);
  }

  return new OfferRouteError(
    'We could not load the data. Check your connection and try again.',
    500,
  );
}

export function createOfferLoader(store: AppStore) {
  return async ({params, request}: LoaderFunctionArgs): Promise<OfferLoaderData> => {
    const offerId = params.id;
    if (!offerId) {
      throw new OfferRouteError('Offer not found.', 404);
    }

    const offerPromise = store.dispatch(fetchOfferAction(offerId));
    const nearbyPromise = store.dispatch(fetchNearbyOffersAction(offerId));
    const reviewsPromise = store.dispatch(fetchOfferReviewsAction(offerId));

    const handleAbort = () => {
      offerPromise.abort();
      nearbyPromise.abort();
      reviewsPromise.abort();
    };

    if (request.signal.aborted) {
      handleAbort();
    } else {
      request.signal.addEventListener('abort', handleAbort, {once: true});
    }

    try {
      const [offer, nearby, reviews] = await Promise.all([
        offerPromise.unwrap(),
        nearbyPromise.unwrap(),
        reviewsPromise.unwrap(),
      ]);
      const limitedNearby = nearby.slice(0, MAX_NEARBY_OFFERS);

      store.dispatch(
        setOfferDetails({
          offer,
          nearby: limitedNearby,
          reviews,
        }),
      );

      return {
        offer,
        nearby: limitedNearby,
        reviews,
      };
    } catch (caughtError: unknown) {
      if (request.signal.aborted) {
        throw caughtError;
      }

      throw toOfferRouteError(caughtError);
    } finally {
      request.signal.removeEventListener('abort', handleAbort);
    }
  };
}
