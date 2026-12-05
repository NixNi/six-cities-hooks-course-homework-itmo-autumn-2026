import {render, screen} from '@testing-library/react';
import {RouterProvider, createMemoryRouter} from 'react-router';
import {describe, expect, it} from 'vitest';
import {AppRoute} from '../../const';
import {MOCK_OFFER_PREVIEWS, MOCK_OFFERS} from '../../mocks/offers';
import {MOCK_REVIEWS} from '../../mocks/reviews';
import {createAppRoutes} from './app-routes';

describe('Application routing', () => {
  it('renders MainPage on "/" route', () => {
    const router = createMemoryRouter(
      createAppRoutes({
        offers: MOCK_OFFER_PREVIEWS,
        fullOffers: MOCK_OFFERS,
        reviews: MOCK_REVIEWS,
      }),
      {initialEntries: [AppRoute.Main]},
    );

    render(<RouterProvider router={router} />);

    expect(document.title).toBe('Six Cities - Paris');
    expect(screen.getByText('4 places to stay in Paris')).toBeInTheDocument();
    expect(screen.getByText(MOCK_OFFER_PREVIEWS[0].title)).toBeInTheDocument();
  });
});
