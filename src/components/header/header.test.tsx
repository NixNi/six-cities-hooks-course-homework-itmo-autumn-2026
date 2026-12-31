import {act, fireEvent, render, screen, waitFor} from '@testing-library/react';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {Provider} from 'react-redux';
import {MemoryRouter} from 'react-router';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {APIRoute, AppRoute, AuthorizationStatus, RequestStatus} from '../../const';
import {createAppStore} from '../../store';
import {TEST_OFFER_PREVIEWS, TEST_USER} from '../../test-utils/fixtures';
import Header from './header';

function setNavigatorOnline(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', {
    value,
    configurable: true,
  });
}

describe('Component: Header', () => {
  let api = axios.create();
  let mockApi = new MockAdapter(api);

  beforeEach(() => {
    setNavigatorOnline(true);
    api = axios.create();
    mockApi = new MockAdapter(api);
  });

  afterEach(() => {
    setNavigatorOnline(true);
    mockApi.restore();
  });

  it('renders Sign in link for guest and marks aria-current on login page', () => {
    const store = createAppStore(undefined, api);
    const {rerender} = render(
      <Provider store={store}>
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </Provider>,
    );

    const signInLink = screen.getByRole('link', {name: 'Sign in'});
    expect(signInLink).toHaveAttribute('href', AppRoute.Login);
    expect(signInLink).not.toHaveAttribute('aria-current');

    rerender(
      <Provider store={store}>
        <MemoryRouter>
          <Header isLoginPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByRole('link', {name: 'Sign in'})).toHaveAttribute('aria-current', 'page');
  });

  it('renders user email, hides favorites badge when count is 0, and signs out', async () => {
    mockApi.onDelete(APIRoute.Logout).reply(204);
    mockApi.onGet(APIRoute.Offers).reply(200, TEST_OFFER_PREVIEWS);

    const store = createAppStore(
      {
        user: {
          authorizationStatus: AuthorizationStatus.Auth,
          user: TEST_USER,
          loginStatus: RequestStatus.Success,
          loginError: null,
        },
        favorites: {
          favorites: [],
          status: RequestStatus.Success,
          error: null,
          toastError: null,
        },
      },
      api,
    );

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByText(TEST_USER.email)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Favorites count:/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', {name: 'Sign out'}));

    await waitFor(() => {
      expect(mockApi.history.delete).toHaveLength(1);
    });
    expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(screen.getByRole('link', {name: 'Sign in'})).toBeInTheDocument();
  });

  it('shows favorites count badge, OfflineBar when offline, and ToastError when set', () => {
    const favorites = TEST_OFFER_PREVIEWS.filter((item) => item.isFavorite);
    const store = createAppStore(
      {
        user: {
          authorizationStatus: AuthorizationStatus.Auth,
          user: TEST_USER,
          loginStatus: RequestStatus.Success,
          loginError: null,
        },
        favorites: {
          favorites,
          status: RequestStatus.Success,
          error: null,
          toastError: 'Could not update favorites.',
        },
      },
      api,
    );

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </Provider>,
    );

    expect(
      screen.getByLabelText(`Favorites count: ${String(favorites.length)}`),
    ).toHaveTextContent(String(favorites.length));
    expect(screen.getByText('Could not update favorites.')).toBeInTheDocument();

    act(() => {
      setNavigatorOnline(false);
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByText('No connection. Some actions are unavailable.')).toBeInTheDocument();
  });
});
