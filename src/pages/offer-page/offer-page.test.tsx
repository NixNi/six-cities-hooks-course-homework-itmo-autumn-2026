import {act, render, screen, waitFor} from '@testing-library/react';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {Provider} from 'react-redux';
import {MemoryRouter, Route, Routes} from 'react-router';
import {describe, expect, it} from 'vitest';
import {APIRoute, AppRoute, AuthorizationStatus, RequestStatus} from '../../const';
import {createAppStore} from '../../store';
import {
  TEST_OFFER_PREVIEWS,
  TEST_OFFERS,
  TEST_REVIEWS,
  TEST_USER,
} from '../../test-utils/fixtures';
import OfferPage from './offer-page';

function renderOfferPage(
  offerId: string,
  authorizationStatus: AuthorizationStatus = AuthorizationStatus.NoAuth,
) {
  const api = axios.create();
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

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/offer/${offerId}`]}>
        <Routes>
          <Route path={AppRoute.Offer} element={<OfferPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

describe('Page: OfferPage', () => {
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

  it('renders 404 NotFoundPage when offer id is unknown', async () => {
    renderOfferPage('non-existent-id');

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /404\s*Not Found/})).toBeInTheDocument();
    });
    expect(document.title).toBe('Six Cities - 404');
  });

  it('retries failed offer request automatically when network reconnects (H11)', async () => {
    const offer = TEST_OFFERS[0];
    const api = axios.create();
    const mockApi = new MockAdapter(api);
    let attempts = 0;

    mockApi.onGet(`${APIRoute.Offers}/${offer.id}`).reply(() => {
      attempts += 1;
      return attempts <= 2 ? [503, {message: 'Offline'}] : [200, offer];
    });
    mockApi
      .onGet(`${APIRoute.Offers}/${offer.id}/nearby`)
      .reply(200, TEST_OFFER_PREVIEWS.filter((item) => item.id !== offer.id));
    mockApi.onGet(`${APIRoute.Comments}/${offer.id}`).reply(200, TEST_REVIEWS);

    Object.defineProperty(window.navigator, 'onLine', {value: false, configurable: true});

    const store = createAppStore(undefined, api);
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[`/offer/${offer.id}`]}>
          <Routes>
            <Route path={AppRoute.Offer} element={<OfferPage />} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    await waitFor(
      () => {
        expect(screen.getByRole('alert')).toHaveTextContent('Offline');
      },
      {timeout: 2500},
    );

    act(() => {
      Object.defineProperty(window.navigator, 'onLine', {value: true, configurable: true});
      window.dispatchEvent(new Event('online'));
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: offer.title})).toBeInTheDocument();
    });
  });
});
