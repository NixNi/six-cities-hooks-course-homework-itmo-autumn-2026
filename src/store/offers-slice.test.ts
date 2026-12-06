import {describe, expect, it} from 'vitest';
import {DEFAULT_CITY} from '../const';
import {MOCK_OFFER_PREVIEWS} from '../mocks/offers';
import {changeCity, initialState, offersReducer, setOffers} from './offers-slice';

describe('Reducer: offersSlice', () => {
  it('returns initial state when passed unknown action', () => {
    const result = offersReducer(undefined, {type: 'UNKNOWN_ACTION'});

    expect(result).toEqual({
      city: DEFAULT_CITY,
      offers: [],
    });
  });

  it('changes selected city on offers/changeCity', () => {
    const action = changeCity('Amsterdam');
    expect(action.type).toBe('offers/changeCity');

    const result = offersReducer(initialState, action);
    expect(result.city).toBe('Amsterdam');
  });

  it('fills offers list on offers/setOffers', () => {
    const action = setOffers(MOCK_OFFER_PREVIEWS);
    expect(action.type).toBe('offers/setOffers');

    const result = offersReducer(initialState, action);
    expect(result.offers).toEqual(MOCK_OFFER_PREVIEWS);
  });
});
