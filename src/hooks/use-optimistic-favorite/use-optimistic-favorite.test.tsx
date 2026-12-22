import {act, renderHook, waitFor} from '@testing-library/react';
import axios from 'axios';
import type {AxiosResponse, InternalAxiosRequestConfig} from 'axios';
import MockAdapter from 'axios-mock-adapter';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {MemoryRouter, Route, Routes, useLocation} from 'react-router';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {APIRoute, AppRoute, AuthorizationStatus, DEFAULT_CITY, RequestStatus} from '../../const';
import {createAppStore} from '../../store';
import type {AppStore} from '../../store';
import {useAppSelector} from '../../store/hooks';
import {selectOffers} from '../../store/selectors';
import {TEST_OFFER_PREVIEWS, TEST_USER} from '../../test-utils/fixtures';
import {useOptimisticFavorite} from './use-optimistic-favorite';

function createAuthStore(
  api: ReturnType<typeof axios.create>,
  initialFavorite: boolean,
  authorizationStatus: AuthorizationStatus = AuthorizationStatus.Auth,
) {
  const offer = {...TEST_OFFER_PREVIEWS[0], isFavorite: initialFavorite};
  return createAppStore(
    {
      offers: {
        city: DEFAULT_CITY,
        offers: [offer],
        status: RequestStatus.Success,
        error: null,
      },
      user: {
        authorizationStatus,
        user: authorizationStatus === AuthorizationStatus.Auth ? TEST_USER : null,
        loginStatus: RequestStatus.Idle,
        loginError: null,
      },
      favorites: {
        favorites: initialFavorite ? [offer] : [],
        status: RequestStatus.Success,
        error: null,
        toastError: null,
      },
    },
    api,
  );
}

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

function createWrapper(store: AppStore, initialPath = '/') {
  return function Wrapper({children}: {children: ReactNode}) {
    return (
      <Provider store={store}>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path="/" element={<>{children}</>} />
            <Route path={AppRoute.Login} element={<LocationProbe />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
  };
}

function useConnectedFavorite(offerId: string) {
  const offer = useAppSelector(selectOffers).find((item) => item.id === offerId);
  return useOptimisticFavorite(offerId, offer?.isFavorite ?? false);
}

export interface DeferredFavRequest {
  url: string;
  resolve: (data: unknown) => void;
  reject: (reason: unknown) => void;
}

export function createFavDeferredAdapter() {
  const requests: DeferredFavRequest[] = [];
  let inFlight = 0;
  let maxConcurrent = 0;

  const adapter = (config: InternalAxiosRequestConfig): Promise<AxiosResponse> =>
    new Promise((resolvePromise, rejectPromise) => {
      inFlight += 1;
      maxConcurrent = Math.max(maxConcurrent, inFlight);

      requests.push({
        url: config.url ?? '',
        resolve: (data: unknown) => {
          inFlight -= 1;
          resolvePromise({
            data,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
        },
        reject: (reason: unknown) => {
          inFlight -= 1;
          rejectPromise(reason instanceof Error ? reason : new Error('Request failed'));
        },
      });
    });

  return {
    adapter,
    requests,
    getMaxConcurrent: () => maxConcurrent,
  };
}

describe('Hook: useOptimisticFavorite', () => {
  let api = axios.create();
  let mockApi = new MockAdapter(api);

  beforeEach(() => {
    api = axios.create();
    mockApi = new MockAdapter(api);
  });

  afterEach(() => {
    mockApi.restore();
  });

  it('redirects unauthorized user to /login without sending a server request', () => {
    const store = createAuthStore(api, false, AuthorizationStatus.NoAuth);
    const {result} = renderHook(() => useConnectedFavorite(TEST_OFFER_PREVIEWS[0].id), {
      wrapper: createWrapper(store),
    });

    act(() => {
      result.current.toggleFavorite();
    });

    expect(mockApi.history.post).toHaveLength(0);
    expect(result.current.isFavorite).toBe(false);
  });

  it('flips favorite immediately before server responds and keeps value on success', async () => {
    const target = {...TEST_OFFER_PREVIEWS[0], isFavorite: false};
    const {adapter, requests} = createFavDeferredAdapter();
    const store = createAuthStore(axios.create({adapter}), false);

    const {result} = renderHook(() => useConnectedFavorite(target.id), {
      wrapper: createWrapper(store),
    });

    expect(result.current.isFavorite).toBe(false);

    act(() => {
      result.current.toggleFavorite();
    });

    expect(result.current.isFavorite).toBe(true);
    expect(requests).toHaveLength(1);
    expect(requests[0]?.url).toBe(`${APIRoute.Favorite}/${target.id}/1`);

    await act(async () => {
      requests[0]?.resolve({...target, isFavorite: true});
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
    });
    expect(result.current.isFavorite).toBe(true);
    expect(result.current.error).toBeNull();
    expect(store.getState().favorites.favorites).toHaveLength(1);
  });

  it('rolls back favorite icon and sets error when server responds with 500', async () => {
    const target = TEST_OFFER_PREVIEWS[0];
    mockApi.onPost(`${APIRoute.Favorite}/${target.id}/1`).reply(500, {message: 'Server failed'});

    const store = createAuthStore(api, false);
    const {result} = renderHook(() => useConnectedFavorite(target.id), {
      wrapper: createWrapper(store),
    });

    act(() => {
      result.current.toggleFavorite();
    });

    await waitFor(() => {
      expect(result.current.error).toBe('Server failed');
    });

    expect(result.current.isFavorite).toBe(false);
    expect(store.getState().favorites.toastError).toBe('Server failed');
    expect(store.getState().favorites.favorites).toHaveLength(0);

    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
    expect(store.getState().favorites.toastError).toBeNull();
  });

  it('does not roll back on 409 when adding or 404 when removing', async () => {
    const target = TEST_OFFER_PREVIEWS[0];
    mockApi.onPost(`${APIRoute.Favorite}/${target.id}/1`).reply(409);
    mockApi.onPost(`${APIRoute.Favorite}/${target.id}/0`).reply(404);

    const store = createAuthStore(api, false);
    const {result} = renderHook(() => useConnectedFavorite(target.id), {
      wrapper: createWrapper(store),
    });

    act(() => {
      result.current.toggleFavorite();
    });

    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
    });
    expect(result.current.isFavorite).toBe(true);
    expect(result.current.error).toBeNull();

    act(() => {
      result.current.toggleFavorite();
    });

    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
    });
    expect(result.current.isFavorite).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('serializes rapid double click (false -> true -> false) so final state matches server', async () => {
    const target = {...TEST_OFFER_PREVIEWS[0], isFavorite: false};
    const {adapter, requests, getMaxConcurrent} = createFavDeferredAdapter();
    const store = createAuthStore(axios.create({adapter}), false);

    const {result} = renderHook(() => useConnectedFavorite(target.id), {
      wrapper: createWrapper(store),
    });

    act(() => {
      result.current.toggleFavorite();
      result.current.toggleFavorite();
    });

    expect(result.current.isFavorite).toBe(false);
    expect(requests).toHaveLength(1);
    expect(getMaxConcurrent()).toBe(1);
    expect(requests[0]?.url).toBe(`${APIRoute.Favorite}/${target.id}/1`);

    await act(async () => {
      requests[0]?.resolve({...target, isFavorite: true});
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(requests).toHaveLength(2);
    });
    expect(requests[1]?.url).toBe(`${APIRoute.Favorite}/${target.id}/0`);
    expect(getMaxConcurrent()).toBe(1);

    await act(async () => {
      requests[1]?.resolve({...target, isFavorite: false});
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
    });
    expect(result.current.isFavorite).toBe(false);
    expect(store.getState().offers.offers[0]?.isFavorite).toBe(false);
    expect(store.getState().favorites.favorites).toHaveLength(0);
  });

  it('skips redundant request on rapid triple click (false -> true -> false -> true)', async () => {
    const target = {...TEST_OFFER_PREVIEWS[0], isFavorite: false};
    const {adapter, requests, getMaxConcurrent} = createFavDeferredAdapter();
    const store = createAuthStore(axios.create({adapter}), false);

    const {result} = renderHook(() => useConnectedFavorite(target.id), {
      wrapper: createWrapper(store),
    });

    act(() => {
      result.current.toggleFavorite();
      result.current.toggleFavorite();
      result.current.toggleFavorite();
    });

    expect(result.current.isFavorite).toBe(true);
    expect(requests).toHaveLength(1);
    expect(getMaxConcurrent()).toBe(1);

    await act(async () => {
      requests[0]?.resolve({...target, isFavorite: true});
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
    });
    expect(requests).toHaveLength(1);
    expect(result.current.isFavorite).toBe(true);
    expect(store.getState().offers.offers[0]?.isFavorite).toBe(true);
    expect(store.getState().favorites.favorites).toHaveLength(1);
  });

  it('uses fallback message when server fails without response body', async () => {
    const target = TEST_OFFER_PREVIEWS[0];
    mockApi.onPost(`${APIRoute.Favorite}/${target.id}/1`).reply(500);

    const store = createAuthStore(api, false);
    const {result} = renderHook(() => useConnectedFavorite(target.id), {
      wrapper: createWrapper(store),
    });

    act(() => {
      result.current.toggleFavorite();
    });

    await waitFor(() => {
      expect(result.current.error).toBeTruthy();
    });
    expect(result.current.isFavorite).toBe(false);
  });
});
