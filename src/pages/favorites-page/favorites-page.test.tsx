import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {Provider} from 'react-redux';
import {MemoryRouter} from 'react-router';
import {describe, expect, it} from 'vitest';
import {APIRoute, AuthorizationStatus, RequestStatus} from '../../const';
import {createAppStore} from '../../store';
import {TEST_OFFER_PREVIEWS, TEST_USER} from '../../test-utils/fixtures';
import FavoritesPage from './favorites-page';

describe('Page: FavoritesPage', () => {
  it('loads favorites from server and groups them by city', async () => {
    const favorites = TEST_OFFER_PREVIEWS.filter((item) => item.isFavorite);
    const api = axios.create();
    const mockApi = new MockAdapter(api);
    mockApi.onGet(APIRoute.Favorite).reply(200, favorites);

    const store = createAppStore(
      {
        user: {
          authorizationStatus: AuthorizationStatus.Auth,
          user: TEST_USER,
          loginStatus: RequestStatus.Idle,
          loginError: null,
        },
      },
      api,
    );

    render(
      <Provider store={store}>
        <MemoryRouter>
          <FavoritesPage />
        </MemoryRouter>
      </Provider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: 'Saved listing'})).toBeInTheDocument();
    });

    expect(screen.getByRole('link', {name: 'Paris'})).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'Amsterdam'})).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'Cologne'})).toBeInTheDocument();
  });

  it('renders empty state when server returns no favorites', async () => {
    const api = axios.create();
    const mockApi = new MockAdapter(api);
    mockApi.onGet(APIRoute.Favorite).reply(200, []);

    const store = createAppStore(undefined, api);

    render(
      <Provider store={store}>
        <MemoryRouter>
          <FavoritesPage />
        </MemoryRouter>
      </Provider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: 'Nothing yet saved'})).toBeInTheDocument();
    });
  });

  it('renders server error and retries when Try again is clicked', async () => {
    const user = userEvent.setup();
    const api = axios.create();
    const mockApi = new MockAdapter(api);
    let attempts = 0;

    mockApi.onGet(APIRoute.Favorite).reply(() => {
      attempts += 1;
      return attempts === 1 ? [500, {message: 'Failed to load favorites'}] : [200, []];
    });

    const store = createAppStore(undefined, api);

    render(
      <Provider store={store}>
        <MemoryRouter>
          <FavoritesPage />
        </MemoryRouter>
      </Provider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Failed to load favorites');
    });

    await user.click(screen.getByRole('button', {name: 'Try again'}));

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: 'Nothing yet saved'})).toBeInTheDocument();
    });
  });

  it('removes favorite item when bookmark button is clicked', async () => {
    const user = userEvent.setup();
    const favoriteOffer = TEST_OFFER_PREVIEWS.find((item) => item.isFavorite);
    expect(favoriteOffer).toBeDefined();
    if (!favoriteOffer) {
      return;
    }

    const api = axios.create();
    const mockApi = new MockAdapter(api);
    mockApi.onGet(APIRoute.Favorite).reply(200, [favoriteOffer]);
    mockApi
      .onPost(`${APIRoute.Favorite}/${favoriteOffer.id}/0`)
      .reply(200, {...favoriteOffer, isFavorite: false});

    const store = createAppStore(
      {
        user: {
          authorizationStatus: AuthorizationStatus.Auth,
          user: TEST_USER,
          loginStatus: RequestStatus.Idle,
          loginError: null,
        },
      },
      api,
    );

    render(
      <Provider store={store}>
        <MemoryRouter>
          <FavoritesPage />
        </MemoryRouter>
      </Provider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', {name: 'Remove from favorites'})).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', {name: 'Remove from favorites'}));

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: 'Nothing yet saved'})).toBeInTheDocument();
    });
  });
});
