import {render, screen} from '@testing-library/react';
import {MemoryRouter, Route, Routes} from 'react-router';
import {describe, expect, it} from 'vitest';
import {AppRoute} from '../../const';
import {MOCK_OFFER_PREVIEWS, MOCK_OFFERS} from '../../mocks/offers';
import {MOCK_REVIEWS} from '../../mocks/reviews';
import {MOCK_USER} from '../../mocks/user';
import OfferPage from './offer-page';

describe('Page: OfferPage', () => {
  it('sets document title containing the offer title (M4)', () => {
    const offer = MOCK_OFFERS[0];

    render(
      <MemoryRouter initialEntries={[`/offer/${offer.id}`]}>
        <Routes>
          <Route
            path={AppRoute.Offer}
            element={
              <OfferPage
                offers={MOCK_OFFERS}
                offerPreviews={MOCK_OFFER_PREVIEWS}
                reviews={MOCK_REVIEWS}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(document.title).toBe(`Six Cities - ${offer.title}`);
  });

  it('limits gallery to 6 photos and renders exact unrounded rating and pluralized features', () => {
    const offer = MOCK_OFFERS[0];

    const {container} = render(
      <MemoryRouter initialEntries={[`/offer/${offer.id}`]}>
        <Routes>
          <Route
            path={AppRoute.Offer}
            element={
              <OfferPage
                offers={MOCK_OFFERS}
                offerPreviews={MOCK_OFFER_PREVIEWS}
                reviews={MOCK_REVIEWS}
                user={MOCK_USER}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(container.querySelectorAll('.gallery__item')).toHaveLength(6);
    expect(screen.getByText('4.8')).toBeInTheDocument();
    expect(screen.getByText('3 Bedrooms')).toBeInTheDocument();
    expect(screen.getByText('Max 4 adults')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Submit'})).toBeDisabled();
  });

  it('uses singular Bedroom and adult labels when counts equal 1', () => {
    const singularOffer = MOCK_OFFERS[1];

    render(
      <MemoryRouter initialEntries={[`/offer/${singularOffer.id}`]}>
        <Routes>
          <Route
            path={AppRoute.Offer}
            element={
              <OfferPage
                offers={MOCK_OFFERS}
                offerPreviews={MOCK_OFFER_PREVIEWS}
                reviews={MOCK_REVIEWS}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('1 Bedroom')).toBeInTheDocument();
    expect(screen.getByText('Max 1 adult')).toBeInTheDocument();
    expect(screen.queryByRole('button', {name: 'Submit'})).not.toBeInTheDocument();
  });

  it('renders 404 NotFoundPage when offer id is unknown', () => {
    render(
      <MemoryRouter initialEntries={['/offer/non-existent-id']}>
        <Routes>
          <Route
            path={AppRoute.Offer}
            element={
              <OfferPage
                offers={MOCK_OFFERS}
                offerPreviews={MOCK_OFFER_PREVIEWS}
                reviews={MOCK_REVIEWS}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(document.title).toBe('Six Cities - 404');
    expect(screen.getByRole('heading', {name: /404\s*Not Found/})).toBeInTheDocument();
  });
});
