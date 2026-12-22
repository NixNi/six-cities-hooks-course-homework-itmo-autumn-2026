import {render} from '@testing-library/react';
import {Provider} from 'react-redux';
import {MemoryRouter} from 'react-router';
import {describe, expect, it} from 'vitest';
import {RequestStatus} from '../const';
import {MOCK_OFFER_PREVIEWS} from '../mocks/offers';
import {createAppStore} from '../store';
import FavoritesPage from './favorites-page/favorites-page';
import LoginPage from './login-page/login-page';
import MainPage from './main-page/main-page';
import NotFoundPage from './not-found-page/not-found-page';

describe('M4: Page <title> hoisting', () => {
  it('sets city title on MainPage', () => {
    const store = createAppStore({
      offers: {
        city: 'Amsterdam',
        offers: MOCK_OFFER_PREVIEWS,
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
    const favorites = MOCK_OFFER_PREVIEWS.filter((offer) => offer.isFavorite);
    render(
      <MemoryRouter>
        <FavoritesPage favorites={favorites} />
      </MemoryRouter>,
    );

    expect(document.title).toBe(`Six Cities - Favorites (${String(favorites.length)})`);
  });

  it('sets login title on LoginPage', () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(document.title).toBe('Six Cities - Login');
  });

  it('sets 404 title on NotFoundPage', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    );

    expect(document.title).toBe('Six Cities - 404');
  });
});
