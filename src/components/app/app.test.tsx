import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {Provider} from 'react-redux';
import {RouterProvider, createMemoryRouter} from 'react-router';
import {beforeEach, describe, expect, it} from 'vitest';
import {APIRoute, AppRoute, AuthorizationStatus, DEFAULT_CITY, RequestStatus} from '../../const';
import {createAppStore} from '../../store';
import {
  TEST_OFFER_PREVIEWS,
  TEST_OFFERS,
  TEST_REVIEWS,
  TEST_USER,
} from '../../test-utils/fixtures';
import {createAppRoutes} from './app-routes';

function renderRoute(
  initialEntry: string,
  authorizationStatus: AuthorizationStatus = AuthorizationStatus.NoAuth,
) {
  const api = axios.create();
  const mockApi = new MockAdapter(api);
  const targetOffer = TEST_OFFERS[0];

  mockApi.onGet(`${APIRoute.Offers}/${targetOffer.id}`).reply(200, targetOffer);
  mockApi
    .onGet(`${APIRoute.Offers}/${targetOffer.id}/nearby`)
    .reply(
      200,
      TEST_OFFER_PREVIEWS.filter((item) => item.id !== targetOffer.id),
    );
  mockApi.onGet(`${APIRoute.Comments}/${targetOffer.id}`).reply(200, TEST_REVIEWS);
  mockApi.onGet(`${APIRoute.Offers}/unknown-offer-id`).reply(404);
  const favorites = TEST_OFFER_PREVIEWS.filter((item) => item.isFavorite);
  mockApi.onGet(APIRoute.Favorite).reply(200, favorites);

  const store = createAppStore(
    {
      offers: {
        city: DEFAULT_CITY,
        offers: TEST_OFFER_PREVIEWS,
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
        favorites: authorizationStatus === AuthorizationStatus.Auth ? favorites : [],
        status: RequestStatus.Idle,
        error: null,
        toastError: null,
      },
    },
    api,
  );
  const router = createMemoryRouter(createAppRoutes(store), {
    initialEntries: [initialEntry],
  });

  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );

  return {router, mockApi};
}

describe('Application routing', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders MainPage on "/" route', () => {
    renderRoute(AppRoute.Main);

    expect(document.title).toBe('Six Cities - Paris');
    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
    expect(screen.getByText(TEST_OFFER_PREVIEWS[0].title)).toBeInTheDocument();
  });

  it('renders LoginPage on "/login" route', () => {
    renderRoute(AppRoute.Login);

    expect(document.title).toBe('Six Cities - Login');
    expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
  });

  it('redirects authorized user from "/login" to "/"', () => {
    const {router} = renderRoute(AppRoute.Login, AuthorizationStatus.Auth);

    expect(router.state.location.pathname).toBe(AppRoute.Main);
    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
  });

  it('redirects unauthorized user from "/favorites" to "/login"', () => {
    const {router} = renderRoute(AppRoute.Favorites, AuthorizationStatus.NoAuth);

    expect(router.state.location.pathname).toBe(AppRoute.Login);
    expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
  });

  it('renders FavoritesPage on "/favorites" for authorized user', async () => {
    renderRoute(AppRoute.Favorites, AuthorizationStatus.Auth);

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: 'Saved listing'})).toBeInTheDocument();
    });
    expect(document.title).toBe('Six Cities - Favorites (3)');
  });

  it('renders OfferPage on "/offer/:id" for known id', async () => {
    const targetOffer = TEST_OFFERS[0];
    renderRoute(`/offer/${targetOffer.id}`);

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: targetOffer.title})).toBeInTheDocument();
    });
    expect(document.title).toBe(`Six Cities - ${targetOffer.title}`);
  });

  it('renders NotFoundPage on "/offer/:id" for unknown id', async () => {
    renderRoute('/offer/unknown-offer-id');

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /404\s*Not Found/})).toBeInTheDocument();
    });
    expect(document.title).toBe('Six Cities - 404');
  });

  it('renders NotFoundPage on unknown route', () => {
    renderRoute('/some/non-existent/route');

    expect(document.title).toBe('Six Cities - 404');
    expect(screen.getByRole('heading', {name: /404\s*Not Found/})).toBeInTheDocument();
  });

  it('navigates from offer card link to OfferPage and back via header logo', async () => {
    const user = userEvent.setup();
    const {router} = renderRoute(AppRoute.Main);
    const targetOffer = TEST_OFFER_PREVIEWS[0];

    await user.click(screen.getByRole('link', {name: targetOffer.title}));

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: targetOffer.title})).toBeInTheDocument();
    });
    expect(router.state.location.pathname).toBe(`/offer/${targetOffer.id}`);

    const logoLinks = screen.getAllByRole('link', {name: 'Six Cities - go to main page'});
    await user.click(logoLinks[0]);

    expect(router.state.location.pathname).toBe(AppRoute.Main);
    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
  });

  it('preserves MainPage city and search draft when hidden inside Activity (M6)', async () => {
    const user = userEvent.setup();
    const targetOffer = TEST_OFFER_PREVIEWS[0];
    const {router} = renderRoute(AppRoute.Main);

    const searchInput = screen.getByPlaceholderText('Search by title');
    await user.type(searchInput, 'lux');
    expect(searchInput).toHaveValue('lux');

    await user.click(screen.getByRole('link', {name: targetOffer.title}));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe(`/offer/${targetOffer.id}`);
      expect(document.title).toBe(`Six Cities - ${targetOffer.title}`);
    });

    const logoLinks = screen.getAllByRole('link', {name: 'Six Cities - go to main page'});
    await user.click(logoLinks[0]);
    expect(router.state.location.pathname).toBe(AppRoute.Main);
    expect(screen.getByPlaceholderText('Search by title')).toHaveValue('lux');
    expect(document.title).toBe('Six Cities - Paris');
  });

  it('shows opened offer in Recently viewed section after returning to MainPage (H10)', async () => {
    const user = userEvent.setup();
    const targetOffer = TEST_OFFER_PREVIEWS[0];
    const {router} = renderRoute(AppRoute.Main);

    expect(screen.queryByRole('heading', {name: 'Recently viewed'})).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', {name: targetOffer.title}));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe(`/offer/${targetOffer.id}`);
    });

    const logoLinks = screen.getAllByRole('link', {name: 'Six Cities - go to main page'});
    await user.click(logoLinks[0]);
    expect(router.state.location.pathname).toBe(AppRoute.Main);

    const recentHeading = screen.getByRole('heading', {name: 'Recently viewed'});
    const recentSection = recentHeading.closest('section');
    expect(recentSection).toHaveTextContent(targetOffer.title);
  });
});
