import {describe, expect, it} from 'vitest';
import {DEFAULT_CITY, RequestStatus} from '../const';
import {TEST_OFFER_PREVIEWS} from '../test-utils/fixtures';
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
});
