import {useMemo} from 'react';
import {RouterProvider, createBrowserRouter} from 'react-router';
import {AuthorizationStatus} from '../../const';
import {createAppRoutes} from './app-routes';
import type {AppRoutesProps} from './app-routes';

function App({
  offers,
  fullOffers,
  reviews,
  authorizationStatus = AuthorizationStatus.NoAuth,
  user = null,
}: AppRoutesProps) {
  const router = useMemo(
    () =>
      createBrowserRouter(
        createAppRoutes({
          offers,
          fullOffers,
          reviews,
          authorizationStatus,
          user,
        }),
      ),
    [offers, fullOffers, reviews, authorizationStatus, user],
  );

  return <RouterProvider router={router} />;
}

export default App;
