import {DEFAULT_SORT_TYPE, SORT_TYPE_LIST, SortType} from '../const';
import type {OfferPreview} from '../types';

const SORT_TYPE_MAP = new Map<string, SortType>(
  SORT_TYPE_LIST.map((sortType) => [sortType, sortType]),
);

export function parseSortType(raw: string | null): SortType {
  if (raw === null) {
    return DEFAULT_SORT_TYPE;
  }

  return SORT_TYPE_MAP.get(raw) ?? DEFAULT_SORT_TYPE;
}

export function sortOffers(
  offers: readonly OfferPreview[],
  sortType: SortType,
): OfferPreview[] {
  const result = [...offers];

  switch (sortType) {
    case SortType.PriceAsc:
      return result.sort((first, second) => first.price - second.price);
    case SortType.PriceDesc:
      return result.sort((first, second) => second.price - first.price);
    case SortType.RatingDesc:
      return result.sort((first, second) => second.rating - first.rating);
    case SortType.Popular:
    default:
      return result;
  }
}
