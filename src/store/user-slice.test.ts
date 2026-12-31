import {describe, expect, it} from 'vitest';
import {AuthorizationStatus, RequestStatus} from '../const';
import {TEST_USER} from '../test-utils/fixtures';
import {checkAuthAction, loginAction, logoutAction} from './api-actions';
import {clearLoginError, initialState, userReducer} from './user-slice';

describe('Reducer: userSlice', () => {
  it('returns initial state when passed unknown action', () => {
    const result = userReducer(undefined, {type: 'UNKNOWN_ACTION'});
    expect(result).toEqual(initialState);
  });

  it('clears loginError on user/clearLoginError', () => {
    const withError = {...initialState, loginError: 'Wrong credentials'};
    const result = userReducer(withError, clearLoginError());
    expect(result.loginError).toBeNull();
  });

  it('handles checkAuthAction fulfilled, rejected, and aborted', () => {
    const authed = userReducer(
      initialState,
      checkAuthAction.fulfilled(TEST_USER, 'req-1', undefined),
    );
    expect(authed.authorizationStatus).toBe(AuthorizationStatus.Auth);
    expect(authed.user).toEqual(TEST_USER);

    const aborted = userReducer(authed, {
      type: checkAuthAction.rejected.type,
      error: {name: 'AbortError', message: 'Aborted'},
      meta: {
        arg: undefined,
        requestId: 'req-abort',
        requestStatus: 'rejected',
        rejectedWithValue: false,
        aborted: true,
        condition: false,
      },
    });
    expect(aborted).toEqual(authed);

    const guest = userReducer(
      authed,
      checkAuthAction.rejected(new Error('Unauthorized'), 'req-2', undefined),
    );
    expect(guest.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(guest.user).toBeNull();
  });

  it('handles loginAction pending, fulfilled, rejected, and aborted', () => {
    const credentials = {email: TEST_USER.email, password: 'a1'};

    const pending = userReducer(
      {...initialState, loginError: 'Old error'},
      loginAction.pending('req-1', credentials),
    );
    expect(pending.loginStatus).toBe(RequestStatus.Loading);
    expect(pending.loginError).toBeNull();

    const fulfilled = userReducer(
      pending,
      loginAction.fulfilled(TEST_USER, 'req-1', credentials),
    );
    expect(fulfilled.authorizationStatus).toBe(AuthorizationStatus.Auth);
    expect(fulfilled.user).toEqual(TEST_USER);
    expect(fulfilled.loginStatus).toBe(RequestStatus.Success);
    expect(fulfilled.loginError).toBeNull();

    const aborted = userReducer(pending, {
      type: loginAction.rejected.type,
      payload: undefined,
      error: {name: 'AbortError', message: 'Aborted'},
      meta: {
        arg: credentials,
        requestId: 'req-abort',
        requestStatus: 'rejected',
        rejectedWithValue: false,
        aborted: true,
        condition: false,
      },
    });
    expect(aborted).toEqual(pending);

    const withPayload = userReducer(
      pending,
      loginAction.rejected(new Error('HTTP 400'), 'req-2', credentials, 'Invalid email'),
    );
    expect(withPayload.loginStatus).toBe(RequestStatus.Error);
    expect(withPayload.loginError).toBe('Invalid email');

    const withErrorMessage = userReducer(
      pending,
      loginAction.rejected(new Error('Timeout'), 'req-3', credentials),
    );
    expect(withErrorMessage.loginStatus).toBe(RequestStatus.Error);
    expect(withErrorMessage.loginError).toBe('Timeout');

    const withFallback = userReducer(pending, {
      type: loginAction.rejected.type,
      payload: undefined,
      error: {},
      meta: {
        arg: credentials,
        requestId: 'req-4',
        requestStatus: 'rejected',
        rejectedWithValue: false,
        aborted: false,
        condition: false,
      },
    });
    expect(withFallback.loginStatus).toBe(RequestStatus.Error);
    expect(withFallback.loginError).toBe('Invalid email or password. Please try again.');
  });

  it('resets auth state on logoutAction.fulfilled', () => {
    const authed = {
      authorizationStatus: AuthorizationStatus.Auth,
      user: TEST_USER,
      loginStatus: RequestStatus.Success,
      loginError: 'Stale error',
    };

    const result = userReducer(
      authed,
      logoutAction.fulfilled(undefined, 'req-1', undefined),
    );
    expect(result).toEqual({
      authorizationStatus: AuthorizationStatus.NoAuth,
      user: null,
      loginStatus: RequestStatus.Idle,
      loginError: null,
    });
  });
});
