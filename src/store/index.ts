import {combineReducers, configureStore} from '@reduxjs/toolkit';
import type {AxiosInstance} from 'axios';
import {createAPI} from '../services/api';
import {offerDetailsReducer} from './offer-details-slice';
import {offersReducer} from './offers-slice';
import {userReducer} from './user-slice';

const rootReducer = combineReducers({
  offers: offersReducer,
  user: userReducer,
  offerDetails: offerDetailsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore(
  preloadedState?: Partial<RootState>,
  api: AxiosInstance = createAPI(),
) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: api,
        },
      }),
  });
}

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
