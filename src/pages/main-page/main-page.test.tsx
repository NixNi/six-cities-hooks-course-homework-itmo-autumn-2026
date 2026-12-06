import {act, fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {MEDIA_QUERIES, VARIANT_CONFIG} from '../../const';
import {MOCK_OFFER_PREVIEWS} from '../../mocks/offers';
import {setupMatchMediaMock} from '../../test-utils/mock-match-media';
import type {MockMatchMediaController} from '../../test-utils/mock-match-media';
import MainPage from './main-page';

describe('Page: MainPage', () => {
  let matchMediaController: MockMatchMediaController | undefined;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    matchMediaController?.restore();
    matchMediaController = undefined;
  });

  it('highlights hovered card with place-card--active class', () => {
    render(
      <MemoryRouter>
        <MainPage offers={MOCK_OFFER_PREVIEWS} activeCity="Paris" />
      </MemoryRouter>,
    );

    const firstCard = screen.getByText(MOCK_OFFER_PREVIEWS[0].title).closest('article');
    expect(firstCard).toBeInstanceOf(HTMLElement);
    if (firstCard instanceof HTMLElement) {
      expect(firstCard).not.toHaveClass('place-card--active');
      fireEvent.mouseEnter(firstCard);
      expect(firstCard).toHaveClass('place-card--active');
      fireEvent.mouseLeave(firstCard);
      expect(firstCard).not.toHaveClass('place-card--active');
    }
  });

  it('filters offers by title only after variant delay and flushes immediately on Enter', () => {
    render(
      <MemoryRouter>
        <MainPage offers={MOCK_OFFER_PREVIEWS} activeCity="Paris" />
      </MemoryRouter>,
    );

    const searchInput = screen.getByPlaceholderText('Search by title');
    fireEvent.change(searchInput, {target: {value: 'wood'}});

    expect(screen.getByText(MOCK_OFFER_PREVIEWS[0].title)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(VARIANT_CONFIG.searchDelayMs - 1);
    });
    expect(screen.getByText(MOCK_OFFER_PREVIEWS[0].title)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByText(MOCK_OFFER_PREVIEWS[0].title)).not.toBeInTheDocument();
    expect(screen.getByText('Wood and stone place')).toBeInTheDocument();

    fireEvent.change(searchInput, {target: {value: 'forest'}});
    fireEvent.keyDown(searchInput, {key: 'Enter'});

    expect(screen.getByText('Forest house on the edge of the city')).toBeInTheDocument();
    expect(screen.queryByText('Wood and stone place')).not.toBeInTheDocument();
  });

  it('cancels pending search and clears filter when Clear button is clicked', () => {
    render(
      <MemoryRouter>
        <MainPage offers={MOCK_OFFER_PREVIEWS} activeCity="Paris" />
      </MemoryRouter>,
    );

    const searchInput = screen.getByPlaceholderText('Search by title');
    fireEvent.change(searchInput, {target: {value: 'canal'}});

    const clearButton = screen.getByRole('button', {name: 'Clear search'});
    fireEvent.click(clearButton);

    act(() => {
      vi.advanceTimersByTime(VARIANT_CONFIG.searchDelayMs);
    });

    expect(searchInput).toHaveValue('');
    expect(screen.getByText('4 places to stay in Paris')).toBeInTheDocument();
  });

  it('shows List/Map switch on mobile, unmounts hidden view, and shows both on desktop', () => {
    matchMediaController = setupMatchMediaMock({[MEDIA_QUERIES.mobile]: true});

    render(
      <MemoryRouter>
        <MainPage offers={MOCK_OFFER_PREVIEWS} activeCity="Paris" />
      </MemoryRouter>,
    );

    expect(screen.getByRole('radiogroup', {name: 'View'})).toBeInTheDocument();
    expect(screen.getByText('4 places to stay in Paris')).toBeInTheDocument();
    expect(screen.queryByRole('region', {name: 'Map'})).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', {name: 'Map'}));
    expect(screen.getByRole('region', {name: 'Map'})).toBeInTheDocument();
    expect(screen.queryByText('4 places to stay in Paris')).not.toBeInTheDocument();

    act(() => {
      matchMediaController?.setMatches(MEDIA_QUERIES.mobile, false);
    });

    expect(screen.queryByRole('radiogroup', {name: 'View'})).not.toBeInTheDocument();
    expect(screen.getByText('4 places to stay in Paris')).toBeInTheDocument();
    expect(screen.getByRole('region', {name: 'Map'})).toBeInTheDocument();
  });
});
