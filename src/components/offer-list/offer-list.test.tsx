import {fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {MemoryRouter} from 'react-router';
import {describe, expect, it, vi} from 'vitest';
import {createAppStore} from '../../store';
import {TEST_OFFER_PREVIEWS} from '../../test-utils/fixtures';
import OfferList from './offer-list';

describe('Component: OfferList', () => {
  it('renders offer cards with custom className, active highlight, and hover callbacks', () => {
    const offers = TEST_OFFER_PREVIEWS.slice(0, 2);
    const onCardHover = vi.fn();
    const store = createAppStore();

    const {container} = render(
      <Provider store={store}>
        <MemoryRouter>
          <OfferList
            offers={offers}
            className="custom-grid"
            activeOfferId={offers[1].id}
            onCardHover={onCardHover}
          />
        </MemoryRouter>
      </Provider>,
    );

    const grid = container.querySelector('.places-grid');
    expect(grid).toHaveClass('places-grid', 'custom-grid');

    const articles = screen.getAllByRole('article');
    expect(articles).toHaveLength(2);
    expect(articles[0]).not.toHaveClass('place-card--active');
    expect(articles[1]).toHaveClass('place-card--active');

    fireEvent.mouseEnter(articles[0]);
    expect(onCardHover).toHaveBeenCalledWith(offers[0].id);

    fireEvent.mouseLeave(articles[0]);
    expect(onCardHover).toHaveBeenCalledWith(null);
  });
});
