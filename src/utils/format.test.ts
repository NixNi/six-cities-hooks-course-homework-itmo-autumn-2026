import {describe, expect, it} from 'vitest';
import {
  formatBedrooms,
  formatMaxAdults,
  formatOfferType,
  formatPlacesCount,
  formatReviewDate,
  formatReviewDateAttr,
  getRatingPercent,
  getRoundedRating,
} from './format';

describe('Formatting utilities', () => {
  it('rounds and clamps ratings correctly', () => {
    expect(getRoundedRating(3.1)).toBe(3);
    expect(getRoundedRating(4.5)).toBe(5);
    expect(getRoundedRating(-1)).toBe(0);
    expect(getRoundedRating(8)).toBe(5);

    expect(getRatingPercent(3.1)).toBe(60);
    expect(getRatingPercent(4.5)).toBe(100);
  });

  it('formats bedroom and adult counts with proper singular/plural forms', () => {
    expect(formatBedrooms(1)).toBe('1 Bedroom');
    expect(formatBedrooms(3)).toBe('3 Bedrooms');

    expect(formatMaxAdults(1)).toBe('Max 1 adult');
    expect(formatMaxAdults(4)).toBe('Max 4 adults');
  });

  it('formats offer type with capitalized first letter', () => {
    expect(formatOfferType('apartment')).toBe('Apartment');
    expect(formatOfferType('room')).toBe('Room');
    expect(formatOfferType('house')).toBe('House');
    expect(formatOfferType('hotel')).toBe('Hotel');
  });

  it('formats review dates as Month Year and ISO date attribute', () => {
    expect(formatReviewDate('2019-04-24T14:13:56.569Z')).toBe('April 2019');
    expect(formatReviewDateAttr('2019-04-24T14:13:56.569Z')).toBe('2019-04-24');
  });

  it('formats places count heading', () => {
    expect(formatPlacesCount(1, 'Paris')).toBe('1 place to stay in Paris');
    expect(formatPlacesCount(4, 'Amsterdam')).toBe('4 places to stay in Amsterdam');
  });
});
