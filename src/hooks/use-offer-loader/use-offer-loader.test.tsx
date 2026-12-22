import {act, renderHook, waitFor} from '@testing-library/react';
import axios from 'axios';
import type {AxiosError, AxiosResponse, InternalAxiosRequestConfig} from 'axios';
import MockAdapter from 'axios-mock-adapter';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {APIRoute, MAX_NEARBY_OFFERS, VARIANT_CONFIG} from '../../const';
import {createAppStore} from '../../store';
import type {AppStore} from '../../store';
import {TEST_OFFER_PREVIEWS, TEST_OFFERS, TEST_REVIEWS} from '../../test-utils/fixtures';
import {useOfferLoader} from './use-offer-loader';

function createWrapper(store: AppStore) {
  return function Wrapper({children}: {children: ReactNode}) {
    return <Provider store={store}>{children}</Provider>;
  };
}

interface DeferredRequest {
  config: InternalAxiosRequestConfig;
  resolve: (data: unknown) => void;
  reject: (reason: unknown) => void;
  aborted: boolean;
}

function createDeferredAdapter() {
  const requests: DeferredRequest[] = [];

  const adapter = (config: InternalAxiosRequestConfig): Promise<AxiosResponse> =>
    new Promise((resolvePromise, rejectPromise) => {
      const entry: DeferredRequest = {
        config,
        aborted: false,
        resolve: (data: unknown) => {
          resolvePromise({
            data,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
        },
        reject: (reason: unknown) => {
          rejectPromise(reason instanceof Error ? reason : new Error('Request failed'));
        },
      };

      const signal = config.signal;
      if (signal instanceof AbortSignal) {
        signal.addEventListener('abort', () => {
          entry.aborted = true;
          const cancelError = new axios.CanceledError('Request aborted');
          rejectPromise(cancelError);
        });
      }

      requests.push(entry);
    });

  return {adapter, requests};
}

function createTimeoutError(): AxiosError {
  return new axios.AxiosError('timeout of 5000ms exceeded', 'ECONNABORTED');
}

describe('Hook: useOfferLoader', () => {
  let api = axios.create();
  let mockApi = new MockAdapter(api);

  beforeEach(() => {
    api = axios.create();
    mockApi = new MockAdapter(api);
  });

  afterEach(() => {
    mockApi.restore();
  });

  it('loads offer, limits nearby offers to 3, and loads reviews', async () => {
    const offer = TEST_OFFERS[0];
    mockApi.onGet(`${APIRoute.Offers}/${offer.id}`).reply(200, offer);
    mockApi.onGet(`${APIRoute.Offers}/${offer.id}/nearby`).reply(200, TEST_OFFER_PREVIEWS);
    mockApi.onGet(`${APIRoute.Comments}/${offer.id}`).reply(200, TEST_REVIEWS);

    const store = createAppStore(undefined, api);
    const {result} = renderHook(() => useOfferLoader(offer.id, 30), {
      wrapper: createWrapper(store),
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(result.current.offer).toEqual(offer);
    expect(result.current.nearby).toHaveLength(MAX_NEARBY_OFFERS);
    expect(result.current.reviews).toEqual(TEST_REVIEWS);
    expect(result.current.error).toBeNull();
  });

  it('returns not-found immediately on 404 without retrying', async () => {
    mockApi.onGet(`${APIRoute.Offers}/missing`).reply(404);

    const store = createAppStore(undefined, api);
    const {result} = renderHook(() => useOfferLoader('missing', 30), {
      wrapper: createWrapper(store),
    });

    await waitFor(() => {
      expect(result.current.status).toBe('not-found');
    });

    expect(result.current.offer).toBeNull();
    expect(mockApi.history.get).toHaveLength(1);
  });

  it('stays idle when offerId is undefined', () => {
    const store = createAppStore(undefined, api);
    const {result} = renderHook(() => useOfferLoader(undefined, 30), {
      wrapper: createWrapper(store),
    });

    expect(result.current.status).toBe('idle');
    expect(result.current.offer).toBeNull();
    expect(result.current.error).toBeNull();
    expect(mockApi.history.get).toHaveLength(0);
  });

  it('keeps data of the latest offer when an earlier request resolves later (race condition)', async () => {
    const {adapter, requests} = createDeferredAdapter();
    const deferredApi = axios.create({adapter});
    const store = createAppStore(undefined, deferredApi);

    const {result, rerender} = renderHook(
      ({id}: {id: string}) => useOfferLoader(id, 30),
      {
        initialProps: {id: 'offer-1'},
        wrapper: createWrapper(store),
      },
    );

    const firstOfferReq = requests.find((req) => req.config.url === `${APIRoute.Offers}/offer-1`);
    expect(firstOfferReq).toBeDefined();

    rerender({id: 'offer-2'});

    const secondOfferReq = requests.find((req) => req.config.url === `${APIRoute.Offers}/offer-2`);
    expect(secondOfferReq).toBeDefined();
    expect(firstOfferReq?.aborted).toBe(true);

    await act(async () => {
      secondOfferReq?.resolve(TEST_OFFERS[1]);
      await Promise.resolve();
    });

    const secondNearby = requests.find(
      (req) => req.config.url === `${APIRoute.Offers}/offer-2/nearby`,
    );
    const secondReviews = requests.find(
      (req) => req.config.url === `${APIRoute.Comments}/offer-2`,
    );

    await act(async () => {
      secondNearby?.resolve(TEST_OFFER_PREVIEWS);
      secondReviews?.resolve(TEST_REVIEWS);
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });
    expect(result.current.offer?.id).toBe('offer-2');

    await act(async () => {
      firstOfferReq?.resolve(TEST_OFFERS[0]);
      await Promise.resolve();
    });

    expect(result.current.offer?.id).toBe('offer-2');
    expect(result.current.status).toBe('success');
  });

  it('aborts in-flight request on unmount without setting error state', async () => {
    const {adapter, requests} = createDeferredAdapter();
    const deferredApi = axios.create({adapter});
    const store = createAppStore(undefined, deferredApi);

    const {result, unmount} = renderHook(() => useOfferLoader('offer-1', 30), {
      wrapper: createWrapper(store),
    });

    expect(requests).toHaveLength(1);
    unmount();

    expect(requests[0]?.aborted).toBe(true);
    await Promise.resolve();
    expect(result.current.status).not.toBe('error');
  });

  it('retries up to maxRetries on 5xx and succeeds if retry passes', async () => {
    const offer = TEST_OFFERS[0];
    let offerAttempts = 0;

    mockApi.onGet(`${APIRoute.Offers}/${offer.id}`).reply(() => {
      offerAttempts += 1;
      if (offerAttempts === 1) {
        return [503, {message: 'Service Unavailable'}];
      }
      return [200, offer];
    });
    mockApi.onGet(`${APIRoute.Offers}/${offer.id}/nearby`).reply(200, TEST_OFFER_PREVIEWS);
    mockApi.onGet(`${APIRoute.Comments}/${offer.id}`).reply(200, TEST_REVIEWS);

    const store = createAppStore(undefined, api);
    const {result} = renderHook(() => useOfferLoader(offer.id, 20), {
      wrapper: createWrapper(store),
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(offerAttempts).toBe(1 + VARIANT_CONFIG.maxRetries);
    expect(result.current.offer).toEqual(offer);
  });

  it('stops after maxRetries on timeout and allows manual retry', async () => {
    const offer = TEST_OFFERS[0];
    let offerAttempts = 0;

    mockApi.onGet(`${APIRoute.Offers}/${offer.id}`).reply(() => {
      offerAttempts += 1;
      if (offerAttempts <= 1 + VARIANT_CONFIG.maxRetries) {
        return Promise.reject(createTimeoutError());
      }
      return [200, offer];
    });
    mockApi.onGet(`${APIRoute.Offers}/${offer.id}/nearby`).reply(200, TEST_OFFER_PREVIEWS);
    mockApi.onGet(`${APIRoute.Comments}/${offer.id}`).reply(200, TEST_REVIEWS);

    const store = createAppStore(undefined, api);
    const {result} = renderHook(() => useOfferLoader(offer.id, 20), {
      wrapper: createWrapper(store),
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    expect(offerAttempts).toBe(1 + VARIANT_CONFIG.maxRetries);
    expect(result.current.error).toBeTruthy();

    act(() => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(offerAttempts).toBe(2 + VARIANT_CONFIG.maxRetries);
    expect(result.current.offer).toEqual(offer);
  });

  it('cancels scheduled retry timer when unmounted during retry pause', async () => {
    let attempts = 0;
    mockApi.onGet(`${APIRoute.Offers}/offer-1`).reply(() => {
      attempts += 1;
      return [500, {message: 'Server down'}];
    });

    const store = createAppStore(undefined, api);
    const {unmount} = renderHook(() => useOfferLoader('offer-1', 60), {
      wrapper: createWrapper(store),
    });

    await waitFor(() => {
      expect(attempts).toBe(1);
    });

    unmount();

    await new Promise((resolve) => {
      window.setTimeout(resolve, 120);
    });

    expect(attempts).toBe(1);
  });

  it('does not auto-retry on 400 fatal error and supports retry() when offerId is undefined', async () => {
    let attempts = 0;
    mockApi.onGet(`${APIRoute.Offers}/offer-bad`).reply(() => {
      attempts += 1;
      return [400, {message: 'Bad request'}];
    });

    const initialProps: {id: string | undefined} = {id: 'offer-bad'};
    const store = createAppStore(undefined, api);
    const {result, rerender} = renderHook(
      ({id}: {id: string | undefined}) => useOfferLoader(id, 20),
      {
        initialProps,
        wrapper: createWrapper(store),
      },
    );

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    expect(attempts).toBe(1);
    expect(result.current.error).toBe('Bad request');

    rerender({id: undefined});
    expect(result.current.status).toBe('idle');

    act(() => {
      result.current.retry();
    });
    expect(result.current.status).toBe('idle');
  });

  it('ignores non-error response on nearby request after abort on unmount', async () => {
    const {adapter, requests} = createDeferredAdapter();
    const deferredApi = axios.create({adapter});
    const store = createAppStore(undefined, deferredApi);

    const {result, unmount} = renderHook(() => useOfferLoader('offer-1', 20), {
      wrapper: createWrapper(store),
    });

    const offerReq = requests.find((req) => req.config.url === `${APIRoute.Offers}/offer-1`);
    await act(async () => {
      offerReq?.resolve(TEST_OFFERS[0]);
      await Promise.resolve();
    });

    const nearbyReq = requests.find(
      (req) => req.config.url === `${APIRoute.Offers}/offer-1/nearby`,
    );
    expect(nearbyReq).toBeDefined();
    unmount();

    expect(nearbyReq?.aborted).toBe(true);
    expect(result.current.status).not.toBe('error');
  });

  it('handles CanceledError silently and falls back on unexpected errors', async () => {
    const cancelError = new axios.CanceledError('cancelled');
    mockApi.onGet(`${APIRoute.Offers}/offer-cancel`).reply(() => Promise.reject(cancelError));

    const store = createAppStore(undefined, api);
    const {result} = renderHook(() => useOfferLoader('offer-cancel', 20), {
      wrapper: createWrapper(store),
    });

    await new Promise((resolve) => {
      window.setTimeout(resolve, 60);
    });
    expect(result.current.status).toBe('loading');

    mockApi.onGet(`${APIRoute.Offers}/offer-generic`).reply(() =>
      Promise.reject(new Error('Boom')),
    );
    const {result: genericResult} = renderHook(() => useOfferLoader('offer-generic', 20), {
      wrapper: createWrapper(store),
    });

    await waitFor(() => {
      expect(genericResult.current.status).toBe('error');
    });
    expect(genericResult.current.error).toBe('Boom');
  });

  it('uses fallback message for empty errors and ignores late offer/nearby resolves after unmount', async () => {
    const emptyError = new Error('');
    mockApi.onGet(`${APIRoute.Offers}/offer-empty`).reply(() => Promise.reject(emptyError));

    const store = createAppStore(undefined, api);
    const {result} = renderHook(() => useOfferLoader('offer-empty', 20), {
      wrapper: createWrapper(store),
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current.error).toBe(
      'We could not load the data. Check your connection and try again.',
    );

    const {adapter, requests} = createDeferredAdapter();
    const deferredApi = axios.create({adapter});
    const deferredStore = createAppStore(undefined, deferredApi);

    const {unmount} = renderHook(() => useOfferLoader('offer-late', 20), {
      wrapper: createWrapper(deferredStore),
    });
    const firstReq = requests.find((req) => req.config.url === `${APIRoute.Offers}/offer-late`);
    unmount();
    await act(async () => {
      firstReq?.resolve(TEST_OFFERS[0]);
      await Promise.resolve();
    });
    expect(deferredStore.getState().offerDetails.offer).toBeNull();
  });

  it('uses default retryDelayMs and handles 500 without message body', async () => {
    mockApi.onGet(`${APIRoute.Offers}/offer-default-delay`).reply(500);

    const store = createAppStore(undefined, api);
    const {result, unmount} = renderHook(() => useOfferLoader('offer-default-delay'), {
      wrapper: createWrapper(store),
    });

    await waitFor(() => {
      expect(result.current.status).toBe('loading');
    });
    unmount();
  });
});
