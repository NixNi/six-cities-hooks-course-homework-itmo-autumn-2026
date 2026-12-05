import type {RouteObject} from 'react-router';
import {AppRoute, AuthorizationStatus, DEFAULT_CITY} from '../../const';
import FavoritesPage from '../../pages/favorites-page/favorites-page';
import LoginPage from '../../pages/login-page/login-page';
import MainPage from '../../pages/main-page/main-page';
import NotFoundPage from '../../pages/not-found-page/not-found-page';
import OfferPage from '../../pages/offer-page/offer-page';
import type {AuthInfo, Offer, OfferPreview, Review} from '../../types';
import PrivateRoute from '../private-route/private-route';

export interface AppRoutesProps {
  offers: OfferPreview[];
  fullOffers: Offer[];
  reviews: Review[];
  authorizationStatus?: AuthorizationStatus;
  user?: AuthInfo | null;
}

export function createAppRoutes({
  offers,
  fullOffers,
  reviews,
  authorizationStatus = AuthorizationStatus.NoAuth,
  user = null,
}: AppRoutesProps): RouteObject[] {
  const favorites = offers.filter((offer) => offer.isFavorite);
  const favoritesCount = user ? favorites.length : 0;

  return [
    {
      path: AppRoute.Main,
      element: (
        <MainPage
          offers={offers}
          activeCity={DEFAULT_CITY}
          user={user}
          favoritesCount={favoritesCount}
        />
      ),
    },
    {
      path: AppRoute.Login,
      element: <LoginPage />,
    },
    {
      path: AppRoute.Favorites,
      element: (
        <PrivateRoute authorizationStatus={authorizationStatus}>
          <FavoritesPage favorites={favorites} user={user} />
        </PrivateRoute>
      ),
    },
    {
      path: AppRoute.Offer,
      element: (
        <OfferPage
          offers={fullOffers}
          offerPreviews={offers}
          reviews={reviews}
          user={user}
          favoritesCount={favoritesCount}
        />
      ),
    },
    {
      path: '*',
      element: <NotFoundPage user={user} favoritesCount={favoritesCount} />,
    },
  ];
}
