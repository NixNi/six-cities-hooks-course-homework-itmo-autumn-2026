import {act, render, screen, waitFor} from '@testing-library/react';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {Provider} from 'react-redux';
import {RouterProvider, createMemoryRouter} from 'react-router';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {APIRoute, AppRoute, AuthorizationStatus, RequestStatus} from '../../const';
import {createAppStore} from '../../store';
import {
  TEST_OFFER_PREVIEWS,
  TEST_OFFERS,
  TEST_REVIEWS,
  TEST_USER,
} from '../../test-utils/fixtures';
import OfferErrorBoundary from './offer-error-boundary';
import {createOfferLoader} from './offer-loader';
import OfferLoadingFallback from './offer-loading-fallback';
import OfferPage from './offer-page';

function setupMockApi(api = axios.create()) {
  const mockApi = new MockAdapter(api);

  for (const offer of TEST_OFFERS) {
    mockApi.onGet(`${APIRoute.Offers}/${offer.id}`).reply(200, offer);
    mockApi
      .onGet(`${APIRoute.Offers}/${offer.id}/nearby`)
      .reply(
        200,
        TEST_OFFER_PREVIEWS.filter((item) => item.id !== offer.id),
      );
    mockApi.onGet(`${APIRoute.Comments}/${offer.id}`).reply(200, TEST_REVIEWS);
  }
  mockApi.onGet(`${APIRoute.Offers}/non-existent-id`).reply(404);

  return {api, mockApi};
}

function renderOfferPage(
  offerId: string,
  authorizationStatus: AuthorizationStatus = AuthorizationStatus.NoAuth,
  customApi?: ReturnType<typeof axios.create>,
) {
  const api = customApi ?? setupMockApi().api;
  const store = createAppStore(
    {
      user: {
        authorizationStatus,
        user: authorizationStatus === AuthorizationStatus.Auth ? TEST_USER : null,
        loginStatus: RequestStatus.Idle,
        loginError: null,
      },
    },
    api,
  );
  const router = createMemoryRouter(
    [
      {
        path: AppRoute.Offer,
        loader: createOfferLoader(store),
        element: <OfferPage />,
        HydrateFallback: OfferLoadingFallback,
        errorElement: <OfferErrorBoundary />,
      },
      {
        path: AppRoute.Main,
        element: <div>Main page</div>,
      },
    ],
    {initialEntries: [`/offer/${offerId}`]},
  );

  const view = render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );

  return {...view, router, store};
}

describe('Page: OfferPage (M8 loader)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    Object.defineProperty(window.navigator, 'onLine', {value: true, configurable: true});
  });

  afterEach(() => {
    Object.defineProperty(window.navigator, 'onLine', {value: true, configurable: true});
  });

  it('sets document title containing the offer title (M4)', async () => {
    const offer = TEST_OFFERS[0];
    renderOfferPage(offer.id);

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: offer.title})).toBeInTheDocument();
    });
    expect(document.title).toBe(`Six Cities - ${offer.title}`);
  });

  it('limits gallery to 6 photos and renders exact unrounded rating and pluralized features', async () => {
    const offer = TEST_OFFERS[0];
    const {container} = renderOfferPage(offer.id, AuthorizationStatus.Auth);

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: offer.title})).toBeInTheDocument();
    });

    expect(container.querySelectorAll('.gallery__item')).toHaveLength(6);
    expect(screen.getByText('4.8')).toBeInTheDocument();
    expect(screen.getByText('3 Bedrooms')).toBeInTheDocument();
    expect(screen.getByText('Max 4 adults')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Submit'})).toBeDisabled();
  });

  it('uses singular Bedroom and adult labels when counts equal 1', async () => {
    const singularOffer = TEST_OFFERS[1];
    renderOfferPage(singularOffer.id);

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: singularOffer.title})).toBeInTheDocument();
    });

    expect(screen.getByText('1 Bedroom')).toBeInTheDocument();
    expect(screen.getByText('Max 1 adult')).toBeInTheDocument();
    expect(screen.queryByRole('button', {name: 'Submit'})).not.toBeInTheDocument();
  });

  it('renders HydrateFallback on initial load and useNavigation indicator during offer transition', async () => {
    const firstOffer = TEST_OFFERS[0];
    const secondOffer = TEST_OFFERS[1];
    const api = axios.create();
    const mockApi = new MockAdapter(api);

    let resolveFirst: (() => void) | undefined;
    let resolveSecond: (() => void) | undefined;

    mockApi.onGet(`${APIRoute.Offers}/${firstOffer.id}`).reply(
      () =>
        new Promise((resolve) => {
          resolveFirst = () => {
            resolve([200, firstOffer]);
          };
        }),
    );
    mockApi
      .onGet(`${APIRoute.Offers}/${firstOffer.id}/nearby`)
      .reply(200, TEST_OFFER_PREVIEWS.filter((item) => item.id !== firstOffer.id));
    mockApi.onGet(`${APIRoute.Comments}/${firstOffer.id}`).reply(200, TEST_REVIEWS);

    mockApi.onGet(`${APIRoute.Offers}/${secondOffer.id}`).reply(
      () =>
        new Promise((resolve) => {
          resolveSecond = () => {
            resolve([200, secondOffer]);
          };
        }),
    );
    mockApi
      .onGet(`${APIRoute.Offers}/${secondOffer.id}/nearby`)
      .reply(200, TEST_OFFER_PREVIEWS.filter((item) => item.id !== secondOffer.id));
    mockApi.onGet(`${APIRoute.Comments}/${secondOffer.id}`).reply(200, TEST_REVIEWS);

    const {router} = renderOfferPage(firstOffer.id, AuthorizationStatus.NoAuth, api);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Loading offer...');
    });

    await act(async () => {
      resolveFirst?.();
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: firstOffer.title})).toBeInTheDocument();
    });

    act(() => {
      void router.navigate(`/offer/${secondOffer.id}`);
    });

    await waitFor(() => {
      expect(screen.getByText('Loading offer...')).toBeInTheDocument();
    });
    expect(screen.getByRole('heading', {name: firstOffer.title})).toBeInTheDocument();

    await act(async () => {
      resolveSecond?.();
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: secondOffer.title})).toBeInTheDocument();
    });
  });

  it('renders 404 NotFoundPage via errorElement when offer id is unknown', async () => {
    renderOfferPage('non-existent-id');

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /404\s*Not Found/})).toBeInTheDocument();
    });
    expect(document.title).toBe('Six Cities - 404');
  });

  it('revalidates failed offer loader automatically when network reconnects (H11 + M8)', async () => {
    const offer = TEST_OFFERS[0];
    const api = axios.create();
    const mockApi = new MockAdapter(api);
    let attempts = 0;

    mockApi.onGet(`${APIRoute.Offers}/${offer.id}`).reply(() => {
      attempts += 1;
      return attempts === 1 ? [503, {message: 'Offline'}] : [200, offer];
    });
    mockApi
      .onGet(`${APIRoute.Offers}/${offer.id}/nearby`)
      .reply(200, TEST_OFFER_PREVIEWS.filter((item) => item.id !== offer.id));
    mockApi.onGet(`${APIRoute.Comments}/${offer.id}`).reply(200, TEST_REVIEWS);

    Object.defineProperty(window.navigator, 'onLine', {value: false, configurable: true});

    renderOfferPage(offer.id, AuthorizationStatus.NoAuth, api);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Offline');
    });

    act(() => {
      Object.defineProperty(window.navigator, 'onLine', {value: true, configurable: true});
      window.dispatchEvent(new Event('online'));
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: offer.title})).toBeInTheDocument();
    });
  });

  it('aborts in-flight thunk requests when navigating away mid-load', async () => {
    const firstOffer = TEST_OFFERS[0];
    const api = axios.create();
    const mockApi = new MockAdapter(api);
    const signals: AbortSignal[] = [];

    mockApi.onGet(new RegExp(`^${APIRoute.Offers}/${firstOffer.id}`)).reply((config) => {
      if (config.signal instanceof AbortSignal) {
        signals.push(config.signal);
      }
      return new Promise(() => {
        // Keep pending until navigation aborts the loader request.
      });
    });
    mockApi.onGet(`${APIRoute.Comments}/${firstOffer.id}`).reply((config) => {
      if (config.signal instanceof AbortSignal) {
        signals.push(config.signal);
      }
      return new Promise(() => {
        // Keep pending until navigation aborts the loader request.
      });
    });

    const {router} = renderOfferPage(firstOffer.id, AuthorizationStatus.NoAuth, api);

    await waitFor(() => {
      expect(signals).toHaveLength(3);
    });

    await act(async () => {
      await router.navigate(AppRoute.Main);
    });

    expect(signals.every((signal) => signal.aborted)).toBe(true);
  });
});
