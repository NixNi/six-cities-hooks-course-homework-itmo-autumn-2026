import {render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {MemoryRouter, Route, Routes} from 'react-router';
import {describe, expect, it} from 'vitest';
import {AppRoute, AuthorizationStatus} from '../../const';
import {createAppStore} from '../../store';
import PrivateRoute from './private-route';

describe('Component: PrivateRoute', () => {
  it('redirects to /login when user is not authorized', () => {
    render(
      <Provider store={createAppStore()}>
        <MemoryRouter initialEntries={[AppRoute.Favorites]}>
          <Routes>
            <Route path={AppRoute.Login} element={<h1>Public Login Page</h1>} />
            <Route
              path={AppRoute.Favorites}
              element={
                <PrivateRoute authorizationStatus={AuthorizationStatus.NoAuth}>
                  <h1>Private Favorites Page</h1>
                </PrivateRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByRole('heading', {name: 'Public Login Page'})).toBeInTheDocument();
    expect(screen.queryByRole('heading', {name: 'Private Favorites Page'})).not.toBeInTheDocument();
  });

  it('renders protected children when user is authorized', () => {
    render(
      <Provider store={createAppStore()}>
        <MemoryRouter initialEntries={[AppRoute.Favorites]}>
          <Routes>
            <Route path={AppRoute.Login} element={<h1>Public Login Page</h1>} />
            <Route
              path={AppRoute.Favorites}
              element={
                <PrivateRoute authorizationStatus={AuthorizationStatus.Auth}>
                  <h1>Private Favorites Page</h1>
                </PrivateRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByRole('heading', {name: 'Private Favorites Page'})).toBeInTheDocument();
    expect(screen.queryByRole('heading', {name: 'Public Login Page'})).not.toBeInTheDocument();
  });

  it('renders spinner while authorization status is unknown', () => {
    render(
      <Provider store={createAppStore()}>
        <MemoryRouter initialEntries={[AppRoute.Favorites]}>
          <PrivateRoute authorizationStatus={AuthorizationStatus.Unknown}>
            <h1>Private Favorites Page</h1>
          </PrivateRoute>
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Checking authorization...');
    expect(screen.queryByRole('heading', {name: 'Private Favorites Page'})).not.toBeInTheDocument();
  });
});
