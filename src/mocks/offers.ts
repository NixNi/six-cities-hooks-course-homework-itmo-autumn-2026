import type {Offer, OfferPreview} from '../types';

export const MOCK_OFFERS: Offer[] = [
  {
    id: 'offer-1',
    title: 'Beautiful & luxurious apartment at great location',
    type: 'apartment',
    price: 120,
    city: {
      name: 'Paris',
      location: {
        latitude: 48.85661,
        longitude: 2.351499,
        zoom: 13,
      },
    },
    location: {
      latitude: 48.86861,
      longitude: 2.342499,
      zoom: 16,
    },
    isFavorite: false,
    isPremium: true,
    rating: 4.8,
    description:
      'A quiet cozy and picturesque that hides behind a river by the unique lightness of Paris. The building is green and from 18th century.',
    bedrooms: 3,
    goods: [
      'Wifi',
      'Washing machine',
      'Towels',
      'Heating',
      'Coffee machine',
      'Baby seat',
      'Kitchen',
      'Dishwasher',
      'Cable TV',
      'Fridge',
    ],
    host: {
      name: 'Angelina',
      avatarUrl: '/img/avatars/avatar-angelina.svg',
      isPro: true,
    },
    images: [
      '/img/offers/1.jpg',
      '/img/offers/4.jpg',
      '/img/offers/6.jpg',
      '/img/offers/8.jpg',
      '/img/offers/10.jpg',
      '/img/offers/12.jpg',
      '/img/offers/14.jpg',
    ],
    maxAdults: 4,
  },
  {
    id: 'offer-2',
    title: 'Wood and stone place',
    type: 'room',
    price: 80,
    city: {
      name: 'Paris',
      location: {
        latitude: 48.85661,
        longitude: 2.351499,
        zoom: 13,
      },
    },
    location: {
      latitude: 48.85861,
      longitude: 2.330499,
      zoom: 16,
    },
    isFavorite: true,
    isPremium: false,
    rating: 3.1,
    description:
      'Warm room in a renovated stone building within walking distance of quiet cafes and parks.',
    bedrooms: 1,
    goods: ['Wifi', 'Heating', 'Towels', 'Coffee machine'],
    host: {
      name: 'Max',
      avatarUrl: '/img/avatars/avatar-max.svg',
      isPro: false,
    },
    images: ['/img/offers/2.jpg', '/img/offers/3.jpg', '/img/offers/5.jpg'],
    maxAdults: 1,
  },
  {
    id: 'offer-3',
    title: 'Forest house on the edge of the city',
    type: 'house',
    price: 240,
    city: {
      name: 'Amsterdam',
      location: {
        latitude: 52.37454,
        longitude: 4.897976,
        zoom: 13,
      },
    },
    location: {
      latitude: 52.390955,
      longitude: 4.853097,
      zoom: 16,
    },
    isFavorite: true,
    isPremium: true,
    rating: 4.5,
    description:
      'Spacious independent house with a private garden, bright dining area, and fast transit to the canals.',
    bedrooms: 4,
    goods: ['Wifi', 'Kitchen', 'Dishwasher', 'Washing machine', 'Fridge', 'Heating'],
    host: {
      name: 'Sophia',
      avatarUrl: '/img/avatars/avatar-sophia.svg',
      isPro: true,
    },
    images: [
      '/img/offers/13.jpg',
      '/img/offers/14.jpg',
      '/img/offers/15.jpg',
      '/img/offers/16.jpg',
    ],
    maxAdults: 6,
  },
  {
    id: 'offer-4',
    title: 'Warm loft with a dining room',
    type: 'hotel',
    price: 150,
    city: {
      name: 'Cologne',
      location: {
        latitude: 50.938361,
        longitude: 6.959974,
        zoom: 13,
      },
    },
    location: {
      latitude: 50.941361,
      longitude: 6.949974,
      zoom: 16,
    },
    isFavorite: true,
    isPremium: false,
    rating: 4.2,
    description:
      'Comfortable boutique hotel suite overlooking the old town with breakfast options and high-speed Wi-Fi.',
    bedrooms: 2,
    goods: ['Wifi', 'Air conditioning', 'Cable TV', 'Coffee machine', 'Towels'],
    host: {
      name: 'Leon',
      avatarUrl: '/img/avatars/avatar-leon.svg',
      isPro: false,
    },
    images: ['/img/offers/7.jpg', '/img/offers/9.jpg', '/img/offers/11.jpg'],
    maxAdults: 3,
  },
];

export const MOCK_OFFER_PREVIEWS: OfferPreview[] = MOCK_OFFERS.map((offer) => ({
  id: offer.id,
  title: offer.title,
  type: offer.type,
  price: offer.price,
  previewImage: offer.images[0] ?? '/img/offers/1.jpg',
  city: offer.city,
  location: offer.location,
  isFavorite: offer.isFavorite,
  isPremium: offer.isPremium,
  rating: offer.rating,
}));
