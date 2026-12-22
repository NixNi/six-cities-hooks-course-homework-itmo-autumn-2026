import {createSlice} from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';
import type {Offer, OfferPreview, Review} from '../types';
import {postReviewAction} from './api-actions';

export interface OfferDetailsState {
  offer: Offer | null;
  nearby: OfferPreview[];
  reviews: Review[];
}

export const initialState: OfferDetailsState = {
  offer: null,
  nearby: [],
  reviews: [],
};

const offerDetailsSlice = createSlice({
  name: 'offerDetails',
  initialState,
  reducers: {
    setOfferDetails: (state, action: PayloadAction<OfferDetailsState>) => {
      state.offer = action.payload.offer;
      state.nearby = action.payload.nearby;
      state.reviews = action.payload.reviews;
    },
    clearOfferDetails: (state) => {
      state.offer = null;
      state.nearby = [];
      state.reviews = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(postReviewAction.fulfilled, (state, action) => {
      if (state.offer?.id === action.meta.arg.offerId) {
        state.reviews.unshift(action.payload);
      }
    });
  },
});

export const {setOfferDetails, clearOfferDetails} = offerDetailsSlice.actions;
export const offerDetailsReducer = offerDetailsSlice.reducer;
