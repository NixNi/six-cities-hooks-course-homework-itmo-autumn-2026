import {useMemo} from 'react';
import {Provider} from 'react-redux';
import {RouterProvider, createBrowserRouter} from 'react-router';
import {store as defaultStore} from '../../store';
import type {AppStore} from '../../store';
import {createAppRoutes} from './app-routes';

interface AppProps {
  store?: AppStore;
}

function App({store = defaultStore}: AppProps) {
  const router = useMemo(() => createBrowserRouter(createAppRoutes(store)), [store]);

  return (
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  );
}

export default App;
