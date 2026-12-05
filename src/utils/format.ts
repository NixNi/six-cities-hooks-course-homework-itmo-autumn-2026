import {MAX_RATING, PERCENT_PER_STAR} from '../const';
import type {OfferType} from '../types';

const REVIEW_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function getRoundedRating(rating: number): number {
  const clamped = Math.min(Math.max(rating, 0), MAX_RATING);

  return Math.round(clamped);
}

export function getRatingPercent(rating: number): number {
  return getRoundedRating(rating) * PERCENT_PER_STAR;
}

export function formatBedrooms(bedrooms: number): string {
  return bedrooms === 1 ? '1 Bedroom' : `${String(bedrooms)} Bedrooms`;
}

export function formatMaxAdults(maxAdults: number): string {
  return maxAdults === 1 ? 'Max 1 adult' : `Max ${String(maxAdults)} adults`;
}

export function formatOfferType(type: OfferType): string {
  return `${type.charAt(0).toUpperCase()}${type.slice(1)}`;
}

export function formatReviewDate(isoDate: string): string {
  return REVIEW_DATE_FORMATTER.format(new Date(isoDate));
}

export function formatReviewDateAttr(isoDate: string): string {
  return isoDate.slice(0, 10);
}

export function formatPlacesCount(count: number, city: string): string {
  const placeWord = count === 1 ? 'place' : 'places';

  return `${String(count)} ${placeWord} to stay in ${city}`;
}
