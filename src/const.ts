import type {City} from './types';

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

export const BREAKPOINTS = {
  mobileMax: 767,
  tabletMin: 768,
  desktopMin: 1144,
} as const;

export const MEDIA_QUERIES = {
  mobile: `(max-width: ${String(BREAKPOINTS.mobileMax)}px)`,
} as const;

export const CITY_LOCATIONS: Record<CityName, City> = {
  Paris: {
    name: 'Paris',
    location: {latitude: 48.85661, longitude: 2.351499, zoom: 13},
  },
  Cologne: {
    name: 'Cologne',
    location: {latitude: 50.938361, longitude: 6.959974, zoom: 13},
  },
  Brussels: {
    name: 'Brussels',
    location: {latitude: 50.846557, longitude: 4.351697, zoom: 13},
  },
  Amsterdam: {
    name: 'Amsterdam',
    location: {latitude: 52.37454, longitude: 4.897976, zoom: 13},
  },
  Hamburg: {
    name: 'Hamburg',
    location: {latitude: 53.550341, longitude: 10.000654, zoom: 13},
  },
  Dusseldorf: {
    name: 'Dusseldorf',
    location: {latitude: 51.225402, longitude: 6.776314, zoom: 13},
  },
};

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

export enum SortType {
  Popular = 'popular',
  PriceAsc = 'price-asc',
  PriceDesc = 'price-desc',
  RatingDesc = 'rating-desc',
}

export const DEFAULT_SORT_TYPE = SortType.Popular;

export const SORT_OPTION_LABELS: Record<SortType, string> = {
  [SortType.Popular]: 'Popular',
  [SortType.PriceAsc]: 'Price: low to high',
  [SortType.PriceDesc]: 'Price: high to low',
  [SortType.RatingDesc]: 'Top rated first',
};

export const SORT_TYPE_LIST: readonly SortType[] = [
  SortType.Popular,
  SortType.PriceAsc,
  SortType.PriceDesc,
  SortType.RatingDesc,
];

export const RATING_OPTIONS = [
  {value: 1, label: 'terribly'},
  {value: 2, label: 'badly'},
  {value: 3, label: 'not bad'},
  {value: 4, label: 'good'},
  {value: 5, label: 'perfect'},
] as const;

export const AUTH_TOKEN_KEY = 'six-cities-token';
export const API_TIMEOUT_MS = 5000;
export const DEFAULT_BACKEND_URL = 'https://14.design.htmlacademy.pro/six-cities';
export const H2_RETRY_DELAY_MS = 500;

export const APIRoute = {
  Offers: '/offers',
  Login: '/login',
  Logout: '/logout',
  Comments: '/comments',
  Favorite: '/favorite',
} as const;

export const RequestStatus = {
  Idle: 'idle',
  Loading: 'loading',
  Success: 'success',
  Error: 'error',
} as const;

export type RequestStatus = (typeof RequestStatus)[keyof typeof RequestStatus];
