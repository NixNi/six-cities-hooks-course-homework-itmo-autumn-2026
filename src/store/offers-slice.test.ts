import {describe, expect, it} from 'vitest';
import {DEFAULT_CITY, RequestStatus} from '../const';
import {TEST_OFFER_PREVIEWS} from '../test-utils/fixtures';
import {fetchOffersAction, toggleFavoriteAction} from './api-actions';
import {changeCity, initialState, offersReducer, setOffers} from './offers-slice';

describe('Reducer: offersSlice', () => {
  it('returns initial state when passed unknown action', () => {
    const result = offersReducer(undefined, {type: 'UNKNOWN_ACTION'});

    expect(result).toEqual({
      city: DEFAULT_CITY,
      offers: [],
      status: RequestStatus.Idle,
      error: null,
    });
  });

  it('changes selected city on offers/changeCity', () => {
    const action = changeCity('Amsterdam');
    expect(action.type).toBe('offers/changeCity');

    const result = offersReducer(initialState, action);
    expect(result.city).toBe('Amsterdam');
  });

  it('fills offers list on offers/setOffers', () => {
    const action = setOffers(TEST_OFFER_PREVIEWS);
    expect(action.type).toBe('offers/setOffers');

    const result = offersReducer(initialState, action);
    expect(result.offers).toEqual(TEST_OFFER_PREVIEWS);
    expect(result.status).toBe(RequestStatus.Success);
    expect(result.error).toBeNull();
  });

  it('handles fetchOffersAction pending and fulfilled', () => {
    const pendingState = offersReducer(
      {...initialState, error: 'Previous error'},
      fetchOffersAction.pending('req-1', undefined),
    );
    expect(pendingState.status).toBe(RequestStatus.Loading);
    expect(pendingState.error).toBeNull();

    const fulfilledState = offersReducer(
      pendingState,
      fetchOffersAction.fulfilled(TEST_OFFER_PREVIEWS, 'req-1', undefined),
    );
    expect(fulfilledState.status).toBe(RequestStatus.Success);
    expect(fulfilledState.offers).toEqual(TEST_OFFER_PREVIEWS);
    expect(fulfilledState.error).toBeNull();
  });

  it('handles fetchOffersAction rejected with payload, error message, and default fallback', () => {
    const withPayload = offersReducer(
      initialState,
      fetchOffersAction.rejected(new Error('HTTP 500'), 'req-1', undefined, 'Server exploded'),
    );
    expect(withPayload.status).toBe(RequestStatus.Error);
    expect(withPayload.error).toBe('Server exploded');

    const withErrorMessage = offersReducer(
      initialState,
      fetchOffersAction.rejected(new Error('Network down'), 'req-2', undefined),
    );
    expect(withErrorMessage.status).toBe(RequestStatus.Error);
    expect(withErrorMessage.error).toBe('Network down');

    const withFallback = offersReducer(initialState, {
      type: fetchOffersAction.rejected.type,
      payload: undefined,
      error: {},
      meta: {
        arg: undefined,
        requestId: 'req-3',
        requestStatus: 'rejected',
        rejectedWithValue: false,
        aborted: false,
        condition: false,
      },
    });
    expect(withFallback.status).toBe(RequestStatus.Error);
    expect(withFallback.error).toBe(
      'We could not load the data. Check your connection and try again.',
    );
  });

  it('ignores aborted fetchOffersAction.rejected', () => {
    const previousState = {
      ...initialState,
      offers: TEST_OFFER_PREVIEWS,
      status: RequestStatus.Loading,
    };

    const nextState = offersReducer(previousState, {
      type: fetchOffersAction.rejected.type,
      payload: undefined,
      error: {name: 'AbortError', message: 'Aborted'},
      meta: {
        arg: undefined,
        requestId: 'req-abort',
        requestStatus: 'rejected',
        rejectedWithValue: false,
        aborted: true,
        condition: false,
      },
    });

    expect(nextState).toEqual(previousState);
  });

  it('updates matching offer on toggleFavoriteAction.fulfilled and ignores unknown id', () => {
    const target = TEST_OFFER_PREVIEWS[0];
    const startState = offersReducer(initialState, setOffers(TEST_OFFER_PREVIEWS));

    const toggledState = offersReducer(
      startState,
      toggleFavoriteAction.fulfilled(
        {offerId: target.id, isFavorite: !target.isFavorite, offer: null},
        'req-1',
        {offerId: target.id, isFavorite: !target.isFavorite},
      ),
    );
    expect(toggledState.offers[0]?.isFavorite).toBe(!target.isFavorite);

    const unchangedState = offersReducer(
      toggledState,
      toggleFavoriteAction.fulfilled(
        {offerId: 'missing-id', isFavorite: true, offer: null},
        'req-2',
        {offerId: 'missing-id', isFavorite: true},
      ),
    );
    expect(unchangedState).toEqual(toggledState);
  });
});
