import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Provider} from 'react-redux';
import {RouterProvider, createMemoryRouter} from 'react-router';
import {describe, expect, it} from 'vitest';
import {AppRoute, AuthorizationStatus, DEFAULT_CITY, RequestStatus} from '../../const';
import {MOCK_OFFER_PREVIEWS, MOCK_OFFERS} from '../../mocks/offers';
import {MOCK_REVIEWS} from '../../mocks/reviews';
import {MOCK_USER} from '../../mocks/user';
import {createAppStore} from '../../store';
import {createAppRoutes} from './app-routes';

function renderRoute(
  initialEntry: string,
  authorizationStatus: AuthorizationStatus = AuthorizationStatus.NoAuth,
) {
  const store = createAppStore({
    offers: {
      city: DEFAULT_CITY,
      offers: MOCK_OFFER_PREVIEWS,
      status: RequestStatus.Success,
      error: null,
    },
  });
  const router = createMemoryRouter(
    createAppRoutes({
      offers: MOCK_OFFER_PREVIEWS,
      fullOffers: MOCK_OFFERS,
      reviews: MOCK_REVIEWS,
      authorizationStatus,
      user: authorizationStatus === AuthorizationStatus.Auth ? MOCK_USER : null,
    }),
    {initialEntries: [initialEntry]},
  );

  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );

  return router;
}

describe('Application routing', () => {
  it('renders MainPage on "/" route', () => {
    renderRoute(AppRoute.Main);

    expect(document.title).toBe('Six Cities - Paris');
    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
    expect(screen.getByText(MOCK_OFFER_PREVIEWS[0].title)).toBeInTheDocument();
  });

  it('renders LoginPage on "/login" route', () => {
    renderRoute(AppRoute.Login);

    expect(document.title).toBe('Six Cities - Login');
    expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
  });

  it('redirects unauthorized user from "/favorites" to "/login"', () => {
    const router = renderRoute(AppRoute.Favorites, AuthorizationStatus.NoAuth);

    expect(router.state.location.pathname).toBe(AppRoute.Login);
    expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
  });

  it('renders FavoritesPage on "/favorites" for authorized user', () => {
    renderRoute(AppRoute.Favorites, AuthorizationStatus.Auth);

    expect(screen.getByRole('heading', {name: 'Saved listing'})).toBeInTheDocument();
    expect(document.title).toBe('Six Cities - Favorites (3)');
  });

  it('renders OfferPage on "/offer/:id" for known id', () => {
    const targetOffer = MOCK_OFFERS[0];
    renderRoute(`/offer/${targetOffer.id}`);

    expect(document.title).toBe(`Six Cities - ${targetOffer.title}`);
    expect(screen.getByRole('heading', {name: targetOffer.title})).toBeInTheDocument();
  });

  it('renders NotFoundPage on "/offer/:id" for unknown id', () => {
    renderRoute('/offer/unknown-offer-id');

    expect(document.title).toBe('Six Cities - 404');
    expect(screen.getByRole('heading', {name: /404\s*Not Found/})).toBeInTheDocument();
  });

  it('renders NotFoundPage on unknown route', () => {
    renderRoute('/some/non-existent/route');

    expect(document.title).toBe('Six Cities - 404');
    expect(screen.getByRole('heading', {name: /404\s*Not Found/})).toBeInTheDocument();
  });

  it('navigates from offer card link to OfferPage and back via header logo', async () => {
    const user = userEvent.setup();
    const router = renderRoute(AppRoute.Main);
    const targetOffer = MOCK_OFFER_PREVIEWS[0];

    await user.click(screen.getByRole('link', {name: targetOffer.title}));

    expect(router.state.location.pathname).toBe(`/offer/${targetOffer.id}`);
    expect(screen.getByRole('heading', {name: targetOffer.title})).toBeInTheDocument();

    const logoLinks = screen.getAllByRole('link', {name: 'Six Cities - go to main page'});
    await user.click(logoLinks[0]);

    expect(router.state.location.pathname).toBe(AppRoute.Main);
    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
  });
});
