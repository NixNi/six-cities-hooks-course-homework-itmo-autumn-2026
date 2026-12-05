import type {Review} from '../types';

export const MOCK_REVIEWS: Review[] = [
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
