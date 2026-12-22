import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {describe, expect, it} from 'vitest';
import {TEST_OFFER_PREVIEWS as MOCK_OFFER_PREVIEWS} from '../../test-utils/fixtures';
import type {OfferPreview} from '../../types';
import OfferCard from './offer-card';

const baseOffer: OfferPreview = MOCK_OFFER_PREVIEWS[0];

describe('Component: OfferCard', () => {
  it('renders offer title, price, type, and Premium badge when isPremium is true', () => {
    render(
      <MemoryRouter>
        <OfferCard offer={{...baseOffer, isPremium: true}} />
      </MemoryRouter>,
    );

    expect(screen.getByText(baseOffer.title)).toBeInTheDocument();
    expect(screen.getByText(`€${String(baseOffer.price)}`)).toBeInTheDocument();
    expect(screen.getByText(baseOffer.type)).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
  });

  it('hides Premium badge when isPremium is false', () => {
    render(
      <MemoryRouter>
        <OfferCard offer={{...baseOffer, isPremium: false}} />
      </MemoryRouter>,
    );

    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });

  it('reflects favorite state on the bookmark button', () => {
    const {rerender} = render(
      <MemoryRouter>
        <OfferCard offer={{...baseOffer, isFavorite: false}} />
      </MemoryRouter>,
    );

    const button = screen.getByRole('button', {name: 'Add to favorites'});
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).not.toHaveClass('bookmark--active');

    rerender(
      <MemoryRouter>
        <OfferCard offer={{...baseOffer, isFavorite: true}} />
      </MemoryRouter>,
    );

    const activeButton = screen.getByRole('button', {name: 'Remove from favorites'});
    expect(activeButton).toHaveAttribute('aria-pressed', 'true');
    expect(activeButton).toHaveClass('bookmark--active');
  });

  it.each([
    {rating: 0, expectedWidth: '0%'},
    {rating: 3.1, expectedWidth: '60%'},
    {rating: 4.4, expectedWidth: '80%'},
    {rating: 4.5, expectedWidth: '100%'},
  ])('sets rating fill width to $expectedWidth for rating $rating', ({rating, expectedWidth}) => {
    const {container} = render(
      <MemoryRouter>
        <OfferCard offer={{...baseOffer, rating}} />
      </MemoryRouter>,
    );

    const ratingFill = container.querySelector('.rating__fill');
    expect(ratingFill).toBeInstanceOf(HTMLElement);
    if (ratingFill instanceof HTMLElement) {
      expect(ratingFill.style.getPropertyValue('--rating')).toBe(expectedWidth);
    }
  });
});
