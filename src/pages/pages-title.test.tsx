import {render} from '@testing-library/react';
import {Provider} from 'react-redux';
import {MemoryRouter} from 'react-router';
import {describe, expect, it} from 'vitest';
import {RequestStatus} from '../const';
import {createAppStore} from '../store';
import {TEST_OFFER_PREVIEWS} from '../test-utils/fixtures';
import FavoritesPage from './favorites-page/favorites-page';
import LoginPage from './login-page/login-page';
import MainPage from './main-page/main-page';
import NotFoundPage from './not-found-page/not-found-page';

describe('M4: Page <title> hoisting', () => {
  it('sets city title on MainPage', () => {
    const store = createAppStore({
      offers: {
        city: 'Amsterdam',
        offers: TEST_OFFER_PREVIEWS,
        status: RequestStatus.Success,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <MainPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(document.title).toBe('Six Cities - Amsterdam');
  });

  it('sets favorites count title on FavoritesPage', () => {
    const favorites = TEST_OFFER_PREVIEWS.filter((offer) => offer.isFavorite);
    const store = createAppStore({
      offers: {
        city: 'Paris',
        offers: TEST_OFFER_PREVIEWS,
        status: RequestStatus.Success,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <FavoritesPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(document.title).toBe(`Six Cities - Favorites (${String(favorites.length)})`);
  });

  it('sets login title on LoginPage', () => {
    const store = createAppStore();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(document.title).toBe('Six Cities - Login');
  });

  it('sets 404 title on NotFoundPage', () => {
    const store = createAppStore();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <NotFoundPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(document.title).toBe('Six Cities - 404');
  });
});
