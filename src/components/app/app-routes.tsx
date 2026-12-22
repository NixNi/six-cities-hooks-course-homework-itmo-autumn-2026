import type {RouteObject} from 'react-router';
import {AppRoute} from '../../const';
import FavoritesPage from '../../pages/favorites-page/favorites-page';
import LoginPage from '../../pages/login-page/login-page';
import MainPage from '../../pages/main-page/main-page';
import NotFoundPage from '../../pages/not-found-page/not-found-page';
import OfferPage from '../../pages/offer-page/offer-page';
import PrivateRoute from '../private-route/private-route';

export function createAppRoutes(): RouteObject[] {
  return [
    {
      path: AppRoute.Main,
      element: <MainPage />,
    },
    {
      path: AppRoute.Login,
      element: <LoginPage />,
    },
    {
      path: AppRoute.Favorites,
      element: (
        <PrivateRoute>
          <FavoritesPage />
        </PrivateRoute>
      ),
    },
    {
      path: AppRoute.Offer,
      element: <OfferPage />,
    },
    {
      path: '*',
      element: <NotFoundPage />,
    },
  ];
}
