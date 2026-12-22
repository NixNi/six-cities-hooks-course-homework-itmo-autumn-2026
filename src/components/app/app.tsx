import {useMemo, useState} from 'react';
import {Provider} from 'react-redux';
import {RouterProvider, createBrowserRouter} from 'react-router';
import {AuthorizationStatus, DEFAULT_CITY, RequestStatus} from '../../const';
import {createAppStore} from '../../store';
import {createAppRoutes} from './app-routes';
import type {AppRoutesProps} from './app-routes';

function App({
  offers,
  fullOffers,
  reviews,
  authorizationStatus = AuthorizationStatus.NoAuth,
  user = null,
}: AppRoutesProps) {
  const [appStore] = useState(() =>
    createAppStore({
      offers: {
        city: DEFAULT_CITY,
        offers,
        status: RequestStatus.Success,
        error: null,
      },
    }),
  );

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

  return (
    <Provider store={appStore}>
      <RouterProvider router={router} />
    </Provider>
  );
}

export default App;
