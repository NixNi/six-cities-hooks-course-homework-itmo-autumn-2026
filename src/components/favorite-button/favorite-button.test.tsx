import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {Provider} from 'react-redux';
import {MemoryRouter, Route, Routes} from 'react-router';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {APIRoute, AppRoute, AuthorizationStatus} from '../../const';
import {createAppStore} from '../../store';
import {TEST_OFFER_PREVIEWS, TEST_USER} from '../../test-utils/fixtures';
import FavoriteButton from './favorite-button';

describe('Component: FavoriteButton', () => {
  let api = axios.create();
  let mockApi = new MockAdapter(api);

  beforeEach(() => {
    api = axios.create();
    mockApi = new MockAdapter(api);
  });

  afterEach(() => {
    mockApi.restore();
  });

  it('renders inactive and active states with accessible attributes', () => {
    const store = createAppStore(undefined, api);
    const {rerender} = render(
      <Provider store={store}>
        <MemoryRouter>
          <FavoriteButton offerId="offer-1" isFavorite={false} className="place-card__bookmark" />
        </MemoryRouter>
      </Provider>,
    );

    const button = screen.getByRole('button', {name: 'Add to favorites'});
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveClass('bookmark', 'place-card__bookmark');
    expect(button).not.toHaveClass('bookmark--active');

    rerender(
      <Provider store={store}>
        <MemoryRouter>
          <FavoriteButton offerId="offer-1" isFavorite className="place-card__bookmark" />
        </MemoryRouter>
      </Provider>,
    );

    const activeButton = screen.getByRole('button', {name: 'Remove from favorites'});
    expect(activeButton).toHaveAttribute('aria-pressed', 'true');
    expect(activeButton).toHaveClass('bookmark--active');
  });

  it('redirects guest to /login when clicked', () => {
    const store = createAppStore(
      {
        user: {
          authorizationStatus: AuthorizationStatus.NoAuth,
          user: null,
          loginStatus: 'idle',
          loginError: null,
        },
      },
      api,
    );

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[AppRoute.Main]}>
          <Routes>
            <Route
              path={AppRoute.Main}
              element={
                <FavoriteButton offerId="offer-1" isFavorite={false} className="place-card__bookmark" />
              }
            />
            <Route path={AppRoute.Login} element={<div>Login page</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', {name: 'Add to favorites'}));
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('toggles optimistically and posts favorite status for authorized user', async () => {
    const offer = TEST_OFFER_PREVIEWS[0];
    mockApi
      .onPost(`${APIRoute.Favorite}/${offer.id}/1`)
      .reply(201, {...offer, isFavorite: true});

    const store = createAppStore(
      {
        user: {
          authorizationStatus: AuthorizationStatus.Auth,
          user: TEST_USER,
          loginStatus: 'success',
          loginError: null,
        },
      },
      api,
    );

    render(
      <Provider store={store}>
        <MemoryRouter>
          <FavoriteButton offerId={offer.id} isFavorite={false} className="place-card__bookmark" />
        </MemoryRouter>
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', {name: 'Add to favorites'}));

    await waitFor(() => {
      expect(mockApi.history.post).toHaveLength(1);
    });
    expect(mockApi.history.post[0]?.url).toBe(`${APIRoute.Favorite}/${offer.id}/1`);
    expect(store.getState().favorites.favorites).toHaveLength(1);
  });
});
