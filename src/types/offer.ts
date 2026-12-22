export type OfferType = 'apartment' | 'room' | 'house' | 'hotel';

export interface Location {
  latitude: number;
  longitude: number;
  zoom: number;
}

export interface City {
  name: string;
  location: Location;
}

export interface Host {
  name: string;
  avatarUrl: string;
  isPro: boolean;
}

export interface OfferPreview {
  id: string;
  title: string;
  type: OfferType;
  price: number;
  previewImage: string;
  city: City;
  location: Location;
  isFavorite: boolean;
  isPremium: boolean;
  rating: number;
}

export interface Offer extends Omit<OfferPreview, 'previewImage'> {
  description: string;
  bedrooms: number;
  goods: string[];
  host: Host;
  images: string[];
  maxAdults: number;
}

export interface Review {
  id: string;
  date: string;
  user: Host;
  comment: string;
  rating: number;
}

export interface AuthInfo extends Host {
  email: string;
  token: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface ReviewPayload {
  offerId: string;
  comment: string;
  rating: number;
}

export interface FavoriteStatusPayload {
  offerId: string;
  isFavorite: boolean;
}

export interface ToggleFavoriteResult {
  offerId: string;
  isFavorite: boolean;
  offer: OfferPreview | null;
}
