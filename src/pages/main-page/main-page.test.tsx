import {act, fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {MemoryRouter} from 'react-router';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {DEFAULT_CITY, MEDIA_QUERIES, RequestStatus, VARIANT_CONFIG} from '../../const';
import type {CityName} from '../../const';
import {TEST_OFFER_PREVIEWS as MOCK_OFFER_PREVIEWS} from '../../test-utils/fixtures';
import {createAppStore} from '../../store';
import {setupMatchMediaMock} from '../../test-utils/mock-match-media';
import type {MockMatchMediaController} from '../../test-utils/mock-match-media';
import MainPage from './main-page';

function renderMainPage(city: CityName = DEFAULT_CITY, initialEntries: string[] = ['/']) {
  const store = createAppStore({
    offers: {
      city,
      offers: MOCK_OFFER_PREVIEWS,
      status: RequestStatus.Success,
      error: null,
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>
        <MainPage />
      </MemoryRouter>
    </Provider>,
  );
}

describe('Page: MainPage', () => {
  let matchMediaController: MockMatchMediaController | undefined;

  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    matchMediaController?.restore();
    matchMediaController = undefined;
  });

  it('highlights hovered card with place-card--active class', () => {
    renderMainPage();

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
    renderMainPage();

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

    fireEvent.change(searchInput, {target: {value: 'luxurious'}});
    fireEvent.keyDown(searchInput, {key: 'Enter'});

    expect(screen.getByText(MOCK_OFFER_PREVIEWS[0].title)).toBeInTheDocument();
    expect(screen.queryByText('Wood and stone place')).not.toBeInTheDocument();
  });

  it('cancels pending search and clears filter when Clear button is clicked', () => {
    renderMainPage();

    const searchInput = screen.getByPlaceholderText('Search by title');
    fireEvent.change(searchInput, {target: {value: 'wood'}});

    const clearButton = screen.getByRole('button', {name: 'Clear search'});
    fireEvent.click(clearButton);

    act(() => {
      vi.advanceTimersByTime(VARIANT_CONFIG.searchDelayMs);
    });

    expect(searchInput).toHaveValue('');
    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
  });

  it('switches city via Redux and updates displayed offers and empty state', () => {
    renderMainPage();

    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole('link', {name: 'Amsterdam'}));
    });

    expect(screen.getByText('1 place to stay in Amsterdam')).toBeInTheDocument();
    expect(screen.getByText('Forest house on the edge of the city')).toBeInTheDocument();
    expect(document.title).toBe('Six Cities - Amsterdam');

    act(() => {
      fireEvent.click(screen.getByRole('link', {name: 'Dusseldorf'}));
    });

    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
  });

  it('sorts offers via SortMenu and reads initial sort and search from URL', () => {
    const {container} = renderMainPage('Paris', ['/?sort=price-asc']);

    const headingsAsc = Array.from(container.querySelectorAll('.place-card__title')).map(
      (el) => el.textContent,
    );
    expect(headingsAsc).toEqual([
      'Wood and stone place',
      'Beautiful & luxurious apartment at great location',
    ]);

    fireEvent.click(screen.getByRole('button', {name: /Sort by/}));
    fireEvent.click(screen.getByRole('option', {name: 'Price: high to low'}));

    const headingsDesc = Array.from(container.querySelectorAll('.place-card__title')).map(
      (el) => el.textContent,
    );
    expect(headingsDesc).toEqual([
      'Beautiful & luxurious apartment at great location',
      'Wood and stone place',
    ]);
  });

  it('shows List/Map switch on mobile, unmounts hidden view, and shows both on desktop', () => {
    matchMediaController = setupMatchMediaMock({[MEDIA_QUERIES.mobile]: true});

    renderMainPage();

    expect(screen.getByRole('radiogroup', {name: 'View'})).toBeInTheDocument();
    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
    expect(screen.queryByRole('region', {name: 'Map'})).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', {name: 'Map'}));
    expect(screen.getByRole('region', {name: 'Map'})).toBeInTheDocument();
    expect(screen.queryByText('2 places to stay in Paris')).not.toBeInTheDocument();

    act(() => {
      matchMediaController?.setMatches(MEDIA_QUERIES.mobile, false);
    });

    expect(screen.queryByRole('radiogroup', {name: 'View'})).not.toBeInTheDocument();
    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
    expect(screen.getByRole('region', {name: 'Map'})).toBeInTheDocument();
  });

  it('paginates offers by variant pageSize when more offers are available (H7)', () => {
    const manyParisOffers = Array.from({length: 7}, (_unused, index) => ({
      ...MOCK_OFFER_PREVIEWS[0],
      id: `paris-${String(index + 1)}`,
      title: `Paris Offer ${String(index + 1)}`,
    }));
    const store = createAppStore({
      offers: {
        city: 'Paris',
        offers: manyParisOffers,
        status: RequestStatus.Success,
        error: null,
      },
    });

    const {container} = render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/']}>
          <MainPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(container.querySelectorAll('.place-card')).toHaveLength(VARIANT_CONFIG.pageSize);
    expect(container.querySelector('.places__sentinel')).toBeInTheDocument();
  });

  it('renders Recently viewed section from stored history up to recentCount (H10)', () => {
    window.localStorage.setItem(
      `${VARIANT_CONFIG.storagePrefix}-recent`,
      JSON.stringify(MOCK_OFFER_PREVIEWS),
    );
    const {container} = renderMainPage();

    expect(screen.getByRole('heading', {name: 'Recently viewed'})).toBeInTheDocument();
    expect(container.querySelectorAll('.recent__list .place-card')).toHaveLength(
      VARIANT_CONFIG.recentCount,
    );
  });
});
