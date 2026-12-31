import {describe, expect, it} from 'vitest';
import {TEST_OFFER_PREVIEWS, TEST_OFFERS, TEST_REVIEWS, TEST_USER} from '../test-utils/fixtures';
import {postReviewAction, toggleFavoriteAction} from './api-actions';
import {
  clearOfferDetails,
  initialState,
  offerDetailsReducer,
  setOfferDetails,
} from './offer-details-slice';

describe('Reducer: offerDetailsSlice', () => {
  it('returns initial state when passed unknown action', () => {
    const result = offerDetailsReducer(undefined, {type: 'UNKNOWN_ACTION'});
    expect(result).toEqual(initialState);
  });

  it('sets and clears offer details', () => {
    const payload = {
      offer: TEST_OFFERS[0],
      nearby: TEST_OFFER_PREVIEWS.slice(1, 3),
      reviews: TEST_REVIEWS.slice(0, 2),
    };

    const filled = offerDetailsReducer(initialState, setOfferDetails(payload));
    expect(filled).toEqual(payload);

    const cleared = offerDetailsReducer(filled, clearOfferDetails());
    expect(cleared).toEqual(initialState);
  });

  it('prepends review on postReviewAction.fulfilled only when offer id matches', () => {
    const offer = TEST_OFFERS[0];
    const startState = offerDetailsReducer(
      initialState,
      setOfferDetails({offer, nearby: [], reviews: TEST_REVIEWS.slice(0, 1)}),
    );
    const createdReview = {
      id: 'review-created',
      date: '2026-12-31T10:00:00.000Z',
      user: {name: TEST_USER.name, avatarUrl: TEST_USER.avatarUrl, isPro: TEST_USER.isPro},
      comment: 'Quiet apartment with bright windows and comfortable bed.',
      rating: 5,
    };

    const updated = offerDetailsReducer(
      startState,
      postReviewAction.fulfilled(createdReview, 'req-1', {
        offerId: offer.id,
        comment: createdReview.comment,
        rating: createdReview.rating,
      }),
    );
    expect(updated.reviews[0]).toEqual(createdReview);
    expect(updated.reviews).toHaveLength(2);

    const ignored = offerDetailsReducer(
      updated,
      postReviewAction.fulfilled(createdReview, 'req-2', {
        offerId: 'another-offer-id',
        comment: createdReview.comment,
        rating: createdReview.rating,
      }),
    );
    expect(ignored).toEqual(updated);
  });

  it('syncs offer and matching nearby item on toggleFavoriteAction.fulfilled', () => {
    const offer = TEST_OFFERS[0];
    const nearbyItem = TEST_OFFER_PREVIEWS[1];
    const startState = offerDetailsReducer(
      initialState,
      setOfferDetails({offer, nearby: [nearbyItem], reviews: []}),
    );

    const toggledOffer = offerDetailsReducer(
      startState,
      toggleFavoriteAction.fulfilled(
        {offerId: offer.id, isFavorite: true, offer: null},
        'req-1',
        {offerId: offer.id, isFavorite: true},
      ),
    );
    expect(toggledOffer.offer?.isFavorite).toBe(true);
    expect(toggledOffer.nearby[0]?.isFavorite).toBe(nearbyItem.isFavorite);

    const toggledNearby = offerDetailsReducer(
      toggledOffer,
      toggleFavoriteAction.fulfilled(
        {offerId: nearbyItem.id, isFavorite: false, offer: null},
        'req-2',
        {offerId: nearbyItem.id, isFavorite: false},
      ),
    );
    expect(toggledNearby.offer?.isFavorite).toBe(true);
    expect(toggledNearby.nearby[0]?.isFavorite).toBe(false);

    const unchanged = offerDetailsReducer(
      toggledNearby,
      toggleFavoriteAction.fulfilled(
        {offerId: 'unknown-offer', isFavorite: true, offer: null},
        'req-3',
        {offerId: 'unknown-offer', isFavorite: true},
      ),
    );
    expect(unchanged).toEqual(toggledNearby);
  });
});
