import {createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';
import type {AxiosInstance} from 'axios';
import {APIRoute} from '../const';
import {dropToken, saveToken} from '../services/token';
import type {
  AuthCredentials,
  AuthInfo,
  FavoriteStatusPayload,
  Offer,
  OfferPreview,
  Review,
  ReviewPayload,
  ToggleFavoriteResult,
} from '../types';

export interface OfferLoadError {
  kind: 'not-found' | 'retryable' | 'fatal';
  message: string;
  status?: number;
}

interface ThunkConfig {
  extra: AxiosInstance;
}

interface OfferThunkConfig extends ThunkConfig {
  rejectValue: OfferLoadError;
}

interface MessageThunkConfig extends ThunkConfig {
  rejectValue: string;
}

function getResponseErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (typeof data === 'object' && data !== null && 'message' in data) {
      const msg: unknown = data.message;
      if (typeof msg === 'string' && msg.trim().length > 0) {
        return msg;
      }
    }
    if (error.message.trim().length > 0) {
      return error.message;
    }
  } else if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}

export function classifyAxiosError(error: unknown): OfferLoadError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;

    if (status === 404) {
      return {
        kind: 'not-found',
        message: 'Offer not found.',
        status,
      };
    }

    if (
      status === undefined ||
      status >= 500 ||
      error.code === 'ECONNABORTED' ||
      error.code === 'ERR_NETWORK'
    ) {
      return {
        kind: 'retryable',
        message: getResponseErrorMessage(
          error,
          'We could not load the data. Check your connection and try again.',
        ),
        status,
      };
    }

    return {
      kind: 'fatal',
      message: getResponseErrorMessage(error, 'Failed to load offer data.'),
      status,
    };
  }

  return {
    kind: 'retryable',
    message: getResponseErrorMessage(
      error,
      'We could not load the data. Check your connection and try again.',
    ),
  };
}

export const fetchOffersAction = createAsyncThunk<OfferPreview[], undefined, MessageThunkConfig>(
  'offers/fetchAll',
  async (_arg, {extra: api, signal, rejectWithValue}) => {
    try {
      const {data} = await api.get<OfferPreview[]>(APIRoute.Offers, {signal});
      return data;
    } catch (error) {
      if (signal.aborted || axios.isCancel(error)) {
        throw error;
      }
      return rejectWithValue(
        getResponseErrorMessage(
          error,
          'We could not load the data. Check your connection and try again.',
        ),
      );
    }
  },
);

export const fetchFavoritesAction = createAsyncThunk<OfferPreview[], undefined, MessageThunkConfig>(
  'favorites/fetchAll',
  async (_arg, {extra: api, signal, rejectWithValue}) => {
    try {
      const {data} = await api.get<OfferPreview[]>(APIRoute.Favorite, {signal});
      return data;
    } catch (error) {
      if (signal.aborted || axios.isCancel(error)) {
        throw error;
      }
      return rejectWithValue(
        getResponseErrorMessage(error, 'Could not load favorites. Please try again.'),
      );
    }
  },
);

export const toggleFavoriteAction = createAsyncThunk<
  ToggleFavoriteResult,
  FavoriteStatusPayload,
  MessageThunkConfig
>('favorites/toggle', async ({offerId, isFavorite}, {extra: api, rejectWithValue}) => {
  const statusCode = isFavorite ? 1 : 0;

  try {
    const {data} = await api.post<OfferPreview>(
      `${APIRoute.Favorite}/${offerId}/${String(statusCode)}`,
    );
    return {
      offerId,
      isFavorite: data.isFavorite,
      offer: data,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const httpStatus = error.response?.status;
      if ((isFavorite && httpStatus === 409) || (!isFavorite && httpStatus === 404)) {
        return {
          offerId,
          isFavorite,
          offer: null,
        };
      }
    }

    return rejectWithValue(
      getResponseErrorMessage(error, 'Could not update favorites. Please try again.'),
    );
  }
});

export const checkAuthAction = createAsyncThunk<AuthInfo, undefined, ThunkConfig>(
  'user/checkAuth',
  async (_arg, {extra: api, dispatch, signal}) => {
    const {data} = await api.get<AuthInfo>(APIRoute.Login, {signal});
    void dispatch(fetchFavoritesAction());
    return data;
  },
);

export const loginAction = createAsyncThunk<AuthInfo, AuthCredentials, MessageThunkConfig>(
  'user/login',
  async (credentials, {extra: api, dispatch, rejectWithValue}) => {
    try {
      const {data} = await api.post<AuthInfo>(APIRoute.Login, credentials);
      saveToken(data.token);
      void dispatch(fetchOffersAction());
      void dispatch(fetchFavoritesAction());
      return data;
    } catch (error) {
      return rejectWithValue(
        getResponseErrorMessage(error, 'Invalid email or password. Please try again.'),
      );
    }
  },
);

export const logoutAction = createAsyncThunk<undefined, undefined, ThunkConfig>(
  'user/logout',
  async (_arg, {extra: api, dispatch}) => {
    try {
      await api.delete(APIRoute.Logout);
    } finally {
      dropToken();
      void dispatch(fetchOffersAction());
    }
    return undefined;
  },
);

export const fetchOfferAction = createAsyncThunk<Offer, string, OfferThunkConfig>(
  'offerDetails/fetchOffer',
  async (offerId, {extra: api, signal, rejectWithValue}) => {
    try {
      const {data} = await api.get<Offer>(`${APIRoute.Offers}/${offerId}`, {signal});
      return data;
    } catch (error) {
      if (signal.aborted || axios.isCancel(error)) {
        throw error;
      }
      return rejectWithValue(classifyAxiosError(error));
    }
  },
);

export const fetchNearbyOffersAction = createAsyncThunk<
  OfferPreview[],
  string,
  OfferThunkConfig
>('offerDetails/fetchNearby', async (offerId, {extra: api, signal, rejectWithValue}) => {
  try {
    const {data} = await api.get<OfferPreview[]>(`${APIRoute.Offers}/${offerId}/nearby`, {
      signal,
    });
    return data;
  } catch (error) {
    if (signal.aborted || axios.isCancel(error)) {
      throw error;
    }
    return rejectWithValue(classifyAxiosError(error));
  }
});

export const fetchOfferReviewsAction = createAsyncThunk<Review[], string, OfferThunkConfig>(
  'offerDetails/fetchReviews',
  async (offerId, {extra: api, signal, rejectWithValue}) => {
    try {
      const {data} = await api.get<Review[]>(`${APIRoute.Comments}/${offerId}`, {signal});
      return data;
    } catch (error) {
      if (signal.aborted || axios.isCancel(error)) {
        throw error;
      }
      return rejectWithValue(classifyAxiosError(error));
    }
  },
);

export const postReviewAction = createAsyncThunk<Review, ReviewPayload, MessageThunkConfig>(
  'offerDetails/postReview',
  async ({offerId, comment, rating}, {extra: api, rejectWithValue}) => {
    try {
      const {data} = await api.post<Review>(`${APIRoute.Comments}/${offerId}`, {
        comment,
        rating,
      });
      return data;
    } catch (error) {
      return rejectWithValue(
        getResponseErrorMessage(error, 'Could not submit your review. Please try again.'),
      );
    }
  },
);
