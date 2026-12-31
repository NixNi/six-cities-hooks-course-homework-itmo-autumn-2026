import {describe, expect, it} from 'vitest';
import {AuthorizationStatus, RequestStatus} from '../const';
import {TEST_OFFER_PREVIEWS, TEST_OFFERS, TEST_REVIEWS, TEST_USER} from '../test-utils/fixtures';
import {createAppStore} from './index';
import {setFavoriteError} from './favorites-slice';
import {
  selectAuthorizationStatus,
  selectCity,
  selectCityOffers,
  selectFavorites,
  selectFavoritesCount,
  selectFavoritesError,
  selectFavoritesStatus,
  selectFavoriteToastError,
  selectLoginError,
  selectLoginStatus,
  selectOfferDetails,
  selectOffers,
  selectOffersError,
  selectOffersStatus,
  selectUser,
} from './selectors';

describe('Redux selectors', () => {
  it('selects all slices state and computes favorites count by auth state', () => {
    const favorites = TEST_OFFER_PREVIEWS.filter((item) => item.isFavorite);
    const details = {
      offer: TEST_OFFERS[0],
      nearby: TEST_OFFER_PREVIEWS.slice(1, 3),
      reviews: TEST_REVIEWS.slice(0, 1),
    };

    const authStore = createAppStore({
      offers: {
        city: 'Amsterdam',
        offers: TEST_OFFER_PREVIEWS,
        status: RequestStatus.Success,
        error: 'offers-err',
      },
      favorites: {
        favorites,
        status: RequestStatus.Success,
        error: 'fav-err',
        toastError: 'toast-err',
      },
      user: {
        authorizationStatus: AuthorizationStatus.Auth,
        user: TEST_USER,
        loginStatus: RequestStatus.Success,
        loginError: 'login-err',
      },
      offerDetails: details,
    });

    const state = authStore.getState();
    expect(selectCity(state)).toBe('Amsterdam');
    expect(selectOffers(state)).toEqual(TEST_OFFER_PREVIEWS);
    expect(selectOffersStatus(state)).toBe(RequestStatus.Success);
    expect(selectOffersError(state)).toBe('offers-err');
    expect(selectFavorites(state)).toEqual(favorites);
    expect(selectFavoritesStatus(state)).toBe(RequestStatus.Success);
    expect(selectFavoritesError(state)).toBe('fav-err');
    expect(selectFavoriteToastError(state)).toBe('toast-err');
    expect(selectFavoritesCount(state)).toBe(favorites.length);
    expect(selectAuthorizationStatus(state)).toBe(AuthorizationStatus.Auth);
    expect(selectUser(state)).toEqual(TEST_USER);
    expect(selectLoginStatus(state)).toBe(RequestStatus.Success);
    expect(selectLoginError(state)).toBe('login-err');
    expect(selectOfferDetails(state)).toEqual(details);

    const guestStore = createAppStore({
      favorites: {
        favorites,
        status: RequestStatus.Success,
        error: null,
        toastError: null,
      },
      user: {
        authorizationStatus: AuthorizationStatus.NoAuth,
        user: null,
        loginStatus: RequestStatus.Idle,
        loginError: null,
      },
    });
    expect(selectFavoritesCount(guestStore.getState())).toBe(0);
  });

  it('memoizes selectCityOffers when unrelated state changes', () => {
    const store = createAppStore({
      offers: {
        city: 'Paris',
        offers: TEST_OFFER_PREVIEWS,
        status: RequestStatus.Success,
        error: null,
      },
    });

    const firstResult = selectCityOffers(store.getState());
    expect(firstResult.every((offer) => offer.city.name === 'Paris')).toBe(true);
    expect(firstResult).toHaveLength(2);

    store.dispatch(setFavoriteError('Unrelated toast update'));

    const secondResult = selectCityOffers(store.getState());
    expect(secondResult).toBe(firstResult);
  });
});
