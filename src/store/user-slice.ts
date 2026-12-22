import {createSlice} from '@reduxjs/toolkit';
import {AuthorizationStatus, RequestStatus} from '../const';
import type {AuthInfo} from '../types';
import {checkAuthAction, loginAction, logoutAction} from './api-actions';

export interface UserState {
  authorizationStatus: AuthorizationStatus;
  user: AuthInfo | null;
  loginStatus: RequestStatus;
  loginError: string | null;
}

export const initialState: UserState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  user: null,
  loginStatus: RequestStatus.Idle,
  loginError: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearLoginError: (state) => {
      state.loginError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkAuthAction.fulfilled, (state, action) => {
        state.authorizationStatus = AuthorizationStatus.Auth;
        state.user = action.payload;
      })
      .addCase(checkAuthAction.rejected, (state, action) => {
        if (action.meta.aborted) {
          return;
        }
        state.authorizationStatus = AuthorizationStatus.NoAuth;
        state.user = null;
      })
      .addCase(loginAction.pending, (state) => {
        state.loginStatus = RequestStatus.Loading;
        state.loginError = null;
      })
      .addCase(loginAction.fulfilled, (state, action) => {
        state.authorizationStatus = AuthorizationStatus.Auth;
        state.user = action.payload;
        state.loginStatus = RequestStatus.Success;
        state.loginError = null;
      })
      .addCase(loginAction.rejected, (state, action) => {
        if (action.meta.aborted) {
          return;
        }
        state.loginStatus = RequestStatus.Error;
        state.loginError =
          action.payload ?? action.error.message ?? 'Invalid email or password. Please try again.';
      })
      .addCase(logoutAction.fulfilled, (state) => {
        state.authorizationStatus = AuthorizationStatus.NoAuth;
        state.user = null;
        state.loginStatus = RequestStatus.Idle;
        state.loginError = null;
      });
  },
});

export const {clearLoginError} = userSlice.actions;
export const userReducer = userSlice.reducer;
