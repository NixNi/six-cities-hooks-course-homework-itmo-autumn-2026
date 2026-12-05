import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {MOCK_OFFER_PREVIEWS} from '../mocks/offers';
import FavoritesPage from './favorites-page/favorites-page';
import LoginPage from './login-page/login-page';
import MainPage from './main-page/main-page';
import NotFoundPage from './not-found-page/not-found-page';

describe('M4: Page <title> hoisting', () => {
  it('sets city title on MainPage', () => {
    render(<MainPage offers={MOCK_OFFER_PREVIEWS} activeCity="Amsterdam" />);

    expect(document.title).toBe('Six Cities - Amsterdam');
  });

  it('sets favorites count title on FavoritesPage', () => {
    const favorites = MOCK_OFFER_PREVIEWS.filter((offer) => offer.isFavorite);
    render(<FavoritesPage favorites={favorites} />);

    expect(document.title).toBe(`Six Cities - Favorites (${String(favorites.length)})`);
  });

  it('sets login title on LoginPage', () => {
    render(<LoginPage />);

    expect(document.title).toBe('Six Cities - Login');
  });

  it('sets 404 title on NotFoundPage', () => {
    render(<NotFoundPage />);

    expect(document.title).toBe('Six Cities - 404');
  });
});
