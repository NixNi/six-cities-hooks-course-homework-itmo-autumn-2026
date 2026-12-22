import {createSlice} from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';
import {RequestStatus} from '../const';
import type {OfferPreview} from '../types';
import {fetchFavoritesAction, logoutAction, toggleFavoriteAction} from './api-actions';

export interface FavoritesState {
  favorites: OfferPreview[];
  status: RequestStatus;
  error: string | null;
  toastError: string | null;
}

export const initialState: FavoritesState = {
  favorites: [],
  status: RequestStatus.Idle,
  error: null,
  toastError: null,
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    setFavoriteError: (state, action: PayloadAction<string | null>) => {
      state.toastError = action.payload;
    },
    clearFavoriteError: (state) => {
      state.toastError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFavoritesAction.pending, (state) => {
        state.status = RequestStatus.Loading;
        state.error = null;
      })
      .addCase(fetchFavoritesAction.fulfilled, (state, action) => {
        state.favorites = action.payload;
        state.status = RequestStatus.Success;
        state.error = null;
      })
      .addCase(fetchFavoritesAction.rejected, (state, action) => {
        if (action.meta.aborted) {
          return;
        }
        state.status = RequestStatus.Error;
        state.error =
          action.payload ?? action.error.message ?? 'Could not load favorites. Please try again.';
      })
      .addCase(toggleFavoriteAction.fulfilled, (state, action) => {
        const {offerId, isFavorite, offer} = action.payload;
        if (isFavorite) {
          if (offer) {
            const existingIndex = state.favorites.findIndex((item) => item.id === offerId);
            if (existingIndex >= 0) {
              state.favorites[existingIndex] = offer;
            } else {
              state.favorites.push(offer);
            }
          }
          return;
        }

        state.favorites = state.favorites.filter((item) => item.id !== offerId);
      })
      .addCase(logoutAction.fulfilled, (state) => {
        state.favorites = [];
        state.status = RequestStatus.Idle;
        state.error = null;
        state.toastError = null;
      });
  },
});

export const {setFavoriteError, clearFavoriteError} = favoritesSlice.actions;
export const favoritesReducer = favoritesSlice.reducer;
