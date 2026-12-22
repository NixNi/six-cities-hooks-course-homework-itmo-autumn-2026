import {createSelector} from '@reduxjs/toolkit';
import type {AuthorizationStatus, CityName, RequestStatus} from '../const';
import type {AuthInfo, OfferPreview} from '../types';
import type {RootState} from './index';
import type {OfferDetailsState} from './offer-details-slice';

export const selectCity = (state: RootState): CityName => state.offers.city;
export const selectOffers = (state: RootState): OfferPreview[] => state.offers.offers;
export const selectOffersStatus = (state: RootState): RequestStatus => state.offers.status;
export const selectOffersError = (state: RootState): string | null => state.offers.error;

export const selectCityOffers = createSelector(
  [selectOffers, selectCity],
  (offers, city) => offers.filter((offer) => offer.city.name === city),
);

export const selectFavorites = (state: RootState): OfferPreview[] => state.favorites.favorites;
export const selectFavoritesStatus = (state: RootState): RequestStatus => state.favorites.status;
export const selectFavoritesError = (state: RootState): string | null => state.favorites.error;
export const selectFavoriteToastError = (state: RootState): string | null =>
  state.favorites.toastError;

export const selectFavoritesCount = (state: RootState): number =>
  state.user.user ? state.favorites.favorites.length : 0;

export const selectAuthorizationStatus = (state: RootState): AuthorizationStatus =>
  state.user.authorizationStatus;
export const selectUser = (state: RootState): AuthInfo | null => state.user.user;
export const selectLoginStatus = (state: RootState): RequestStatus => state.user.loginStatus;
export const selectLoginError = (state: RootState): string | null => state.user.loginError;

export const selectOfferDetails = (state: RootState): OfferDetailsState => state.offerDetails;
