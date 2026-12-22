import type {AuthInfo, Offer, OfferPreview, Review} from '../types';

export const TEST_OFFERS: Offer[] = [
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

export const TEST_OFFER_PREVIEWS: OfferPreview[] = TEST_OFFERS.map((offer) => ({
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

export const TEST_REVIEWS: Review[] = [
  {
    id: 'review-1',
    date: '2019-04-03T12:00:00.000Z',
    user: {
      name: 'Christopher',
      avatarUrl: '/img/avatars/user-4.svg',
      isPro: false,
    },
    comment:
      'Nice and clean, but the street gets noisy on Friday nights. The host answered every question within minutes.',
    rating: 3,
  },
  {
    id: 'review-2',
    date: '2019-04-24T14:13:56.569Z',
    user: {
      name: 'Max',
      avatarUrl: '/img/avatars/user-1.svg',
      isPro: false,
    },
    comment:
      'A quiet cozy and picturesque that hides behind a river by the unique lightness of the city. The building is green and from 18th century.',
    rating: 4,
  },
  {
    id: 'review-3',
    date: '2019-04-12T09:30:00.000Z',
    user: {
      name: 'Sophie',
      avatarUrl: '/img/avatars/user-2.svg',
      isPro: true,
    },
    comment:
      'Great location, five minutes to the canals. The bed is huge and the kitchen has everything you need for a lazy breakfast.',
    rating: 5,
  },
  {
    id: 'review-4',
    date: '2020-02-18T16:45:00.000Z',
    user: {
      name: 'Elena',
      avatarUrl: '/img/avatars/user-5.svg',
      isPro: false,
    },
    comment:
      'Very bright rooms and smooth check-in process. Would definitely stay here again on my next trip.',
    rating: 5,
  },
];

export const TEST_USER: AuthInfo = {
  name: 'Oliver Conner',
  avatarUrl: '/img/avatars/user-3.svg',
  isPro: false,
  email: 'oliver.conner@gmail.com',
  token: 'b2xpdmVyLmNvbm5lckBnbWFpbC5jb20=',
};
