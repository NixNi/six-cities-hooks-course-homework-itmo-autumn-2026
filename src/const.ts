export enum AppRoute {
  Main = '/',
  Login = '/login',
  Favorites = '/favorites',
  Offer = '/offer/:id',
}

export enum AuthorizationStatus {
  Auth = 'AUTH',
  NoAuth = 'NO_AUTH',
  Unknown = 'UNKNOWN',
}

export const VARIANT_CONFIG = {
  variantNumber: 1,
  searchDelayMs: 300,
  maxRetries: 1,
  storagePrefix: 'sc-alpha',
  pageSize: 4,
  recentCount: 3,
} as const;

export const CITIES = [
  'Paris',
  'Cologne',
  'Brussels',
  'Amsterdam',
  'Hamburg',
  'Dusseldorf',
] as const;

export type CityName = (typeof CITIES)[number];

export const DEFAULT_CITY: CityName = 'Paris';

export const MAX_RATING = 5;
export const PERCENT_PER_STAR = 20;
export const MAX_OFFER_IMAGES = 6;
export const MAX_REVIEWS_COUNT = 10;
export const MAX_NEARBY_OFFERS = 3;
export const MIN_REVIEW_RATING = 1;
export const MIN_REVIEW_LENGTH = 50;
export const MAX_REVIEW_LENGTH = 300;
export const MOCK_REVIEW_SUBMIT_DELAY_MS = 300;

export const PAGE_TITLE_PREFIX = 'Six Cities';

export const SORT_OPTIONS = [
  'Popular',
  'Price: low to high',
  'Price: high to low',
  'Top rated first',
] as const;

export const RATING_OPTIONS = [
  {value: 1, label: 'terribly'},
  {value: 2, label: 'badly'},
  {value: 3, label: 'not bad'},
  {value: 4, label: 'good'},
  {value: 5, label: 'perfect'},
] as const;
