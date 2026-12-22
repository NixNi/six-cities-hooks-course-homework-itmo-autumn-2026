import {createSlice} from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';
import {DEFAULT_CITY} from '../const';
import type {CityName} from '../const';
import type {OfferPreview} from '../types';

export interface OffersState {
  city: CityName;
  offers: OfferPreview[];
}

export const initialState: OffersState = {
  city: DEFAULT_CITY,
  offers: [],
};

const offersSlice = createSlice({
  name: 'offers',
  initialState,
  reducers: {
    changeCity: (state, action: PayloadAction<CityName>) => {
      state.city = action.payload;
    },
    setOffers: (state, action: PayloadAction<OfferPreview[]>) => {
      state.offers = action.payload;
    },
  },
});

export const {changeCity, setOffers} = offersSlice.actions;
export const offersReducer = offersSlice.reducer;
