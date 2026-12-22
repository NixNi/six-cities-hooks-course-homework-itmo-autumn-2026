import {createSlice} from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';
import {DEFAULT_CITY, RequestStatus} from '../const';
import type {CityName} from '../const';
import type {OfferPreview} from '../types';
import {fetchOffersAction, toggleFavoriteAction} from './api-actions';

export interface OffersState {
  city: CityName;
  offers: OfferPreview[];
  status: RequestStatus;
  error: string | null;
}

export const initialState: OffersState = {
  city: DEFAULT_CITY,
  offers: [],
  status: RequestStatus.Idle,
  error: null,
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
      state.status = RequestStatus.Success;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOffersAction.pending, (state) => {
        state.status = RequestStatus.Loading;
        state.error = null;
      })
      .addCase(fetchOffersAction.fulfilled, (state, action) => {
        state.offers = action.payload;
        state.status = RequestStatus.Success;
        state.error = null;
      })
      .addCase(fetchOffersAction.rejected, (state, action) => {
        if (action.meta.aborted) {
          return;
        }
        state.status = RequestStatus.Error;
        state.error =
          action.payload ??
          action.error.message ??
          'We could not load the data. Check your connection and try again.';
      })
      .addCase(toggleFavoriteAction.fulfilled, (state, action) => {
        const target = state.offers.find((offer) => offer.id === action.payload.offerId);
        if (target) {
          target.isFavorite = action.payload.isFavorite;
        }
      });
  },
});

export const {changeCity, setOffers} = offersSlice.actions;
export const offersReducer = offersSlice.reducer;
