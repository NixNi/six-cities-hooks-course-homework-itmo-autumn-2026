import type {RouteObject} from 'react-router';
import {AppRoute} from '../../const';
import FavoritesPage from '../../pages/favorites-page/favorites-page';
import LoginPage from '../../pages/login-page/login-page';
import NotFoundPage from '../../pages/not-found-page/not-found-page';
import OfferErrorBoundary from '../../pages/offer-page/offer-error-boundary';
import {createOfferLoader} from '../../pages/offer-page/offer-loader';
import OfferLoadingFallback from '../../pages/offer-page/offer-loading-fallback';
import OfferPage from '../../pages/offer-page/offer-page';
import {store as defaultStore} from '../../store';
import type {AppStore} from '../../store';
import PrivateRoute from '../private-route/private-route';
import AppLayout from './app-layout';

export function createAppRoutes(store: AppStore = defaultStore): RouteObject[] {
  return [
    {
      element: <AppLayout />,
      children: [
        {
          path: AppRoute.Main,
          element: null,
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
          loader: createOfferLoader(store),
          element: <OfferPage />,
          HydrateFallback: OfferLoadingFallback,
          errorElement: <OfferErrorBoundary />,
        },
        {
          path: '*',
          element: <NotFoundPage />,
        },
      ],
    },
  ];
}
