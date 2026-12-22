import {renderHook, waitFor} from '@testing-library/react';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {APIRoute, MAX_NEARBY_OFFERS} from '../../const';
import {createAppStore} from '../../store';
import type {AppStore} from '../../store';
import {TEST_OFFER_PREVIEWS, TEST_OFFERS, TEST_REVIEWS} from '../../test-utils/fixtures';
import {useOfferLoader} from './use-offer-loader';

function createWrapper(store: AppStore) {
  return function Wrapper({children}: {children: ReactNode}) {
    return <Provider store={store}>{children}</Provider>;
  };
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
    const {result} = renderHook(() => useOfferLoader(offer.id, 50), {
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
    const {result} = renderHook(() => useOfferLoader('missing', 50), {
      wrapper: createWrapper(store),
    });

    await waitFor(() => {
      expect(result.current.status).toBe('not-found');
    });

    expect(result.current.offer).toBeNull();
    expect(mockApi.history.get).toHaveLength(1);
  });
});
