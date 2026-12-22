import {describe, expect, it} from 'vitest';
import {SortType} from '../const';
import {TEST_OFFER_PREVIEWS as MOCK_OFFER_PREVIEWS} from '../test-utils/fixtures';
import {parseSortType, sortOffers} from './sort';

describe('Sorting utilities', () => {
  it('parses valid SortType values and falls back to Popular on invalid input', () => {
    expect(parseSortType('popular')).toBe(SortType.Popular);
    expect(parseSortType('price-asc')).toBe(SortType.PriceAsc);
    expect(parseSortType('price-desc')).toBe(SortType.PriceDesc);
    expect(parseSortType('rating-desc')).toBe(SortType.RatingDesc);
    expect(parseSortType('unknown')).toBe(SortType.Popular);
    expect(parseSortType(null)).toBe(SortType.Popular);
  });

  it('keeps server order for Popular without mutating input array', () => {
    const originalIds = MOCK_OFFER_PREVIEWS.map((offer) => offer.id);
    const sorted = sortOffers(MOCK_OFFER_PREVIEWS, SortType.Popular);

    expect(sorted).not.toBe(MOCK_OFFER_PREVIEWS);
    expect(sorted.map((offer) => offer.id)).toEqual(originalIds);
    expect(MOCK_OFFER_PREVIEWS.map((offer) => offer.id)).toEqual(originalIds);
  });

  it('sorts offers by price low to high', () => {
    const sorted = sortOffers(MOCK_OFFER_PREVIEWS, SortType.PriceAsc);

    expect(sorted.map((offer) => offer.price)).toEqual([80, 120, 150, 240]);
  });

  it('sorts offers by price high to low', () => {
    const sorted = sortOffers(MOCK_OFFER_PREVIEWS, SortType.PriceDesc);

    expect(sorted.map((offer) => offer.price)).toEqual([240, 150, 120, 80]);
  });

  it('sorts offers by top rated first', () => {
    const sorted = sortOffers(MOCK_OFFER_PREVIEWS, SortType.RatingDesc);

    expect(sorted.map((offer) => offer.rating)).toEqual([4.8, 4.5, 4.2, 3.1]);
  });
});
