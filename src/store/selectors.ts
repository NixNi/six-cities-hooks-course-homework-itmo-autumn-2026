import {createSelector} from '@reduxjs/toolkit';
import type {CityName} from '../const';
import type {OfferPreview} from '../types';
import type {RootState} from './index';

export const selectCity = (state: RootState): CityName => state.offers.city;

export const selectOffers = (state: RootState): OfferPreview[] => state.offers.offers;

export const selectCityOffers = createSelector(
  [selectOffers, selectCity],
  (offers, city) => offers.filter((offer) => offer.city.name === city),
);
