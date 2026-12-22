import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {APIRoute, AUTH_TOKEN_KEY, AuthorizationStatus, RequestStatus} from '../const';
import {TEST_OFFER_PREVIEWS, TEST_OFFERS, TEST_REVIEWS, TEST_USER} from '../test-utils/fixtures';
import {
  checkAuthAction,
  fetchFavoritesAction,
  fetchNearbyOffersAction,
  fetchOfferAction,
  fetchOfferReviewsAction,
  fetchOffersAction,
  loginAction,
  logoutAction,
  postReviewAction,
  toggleFavoriteAction,
} from './api-actions';
import {createAppStore} from './index';
import {setOfferDetails} from './offer-details-slice';
import {setOffers} from './offers-slice';

describe('Async actions (axios-mock-adapter)', () => {
  let api = axios.create();
  let mockApi = new MockAdapter(api);

  beforeEach(() => {
    window.localStorage.clear();
    api = axios.create();
    mockApi = new MockAdapter(api);
  });

  afterEach(() => {
    mockApi.restore();
  });

  it('loads offers on fetchOffersAction fulfilled', async () => {
    mockApi.onGet(APIRoute.Offers).reply(200, TEST_OFFER_PREVIEWS);
    const store = createAppStore(undefined, api);

    await store.dispatch(fetchOffersAction());

    expect(store.getState().offers.status).toBe(RequestStatus.Success);
    expect(store.getState().offers.offers).toEqual(TEST_OFFER_PREVIEWS);
    expect(store.getState().offers.error).toBeNull();
  });

  it('sets error state when fetchOffersAction fails with 500', async () => {
    mockApi.onGet(APIRoute.Offers).reply(500, {message: 'Internal error'});
    const store = createAppStore(undefined, api);

    await store.dispatch(fetchOffersAction());

    expect(store.getState().offers.status).toBe(RequestStatus.Error);
    expect(store.getState().offers.error).toBe('Internal error');
  });

  it('sets Auth on checkAuthAction 200 and NoAuth on 401', async () => {
    mockApi.onGet(APIRoute.Login).reply(200, TEST_USER);
    mockApi.onGet(APIRoute.Favorite).reply(200, []);
    const authStore = createAppStore(undefined, api);
    await authStore.dispatch(checkAuthAction());

    expect(authStore.getState().user.authorizationStatus).toBe(AuthorizationStatus.Auth);
    expect(authStore.getState().user.user).toEqual(TEST_USER);

    mockApi.reset();
    mockApi.onGet(APIRoute.Login).reply(401);
    const guestStore = createAppStore(undefined, api);
    await guestStore.dispatch(checkAuthAction());

    expect(guestStore.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(guestStore.getState().user.user).toBeNull();
  });

  it('saves token on loginAction success and drops token on logoutAction', async () => {
    mockApi.onPost(APIRoute.Login).reply(201, TEST_USER);
    mockApi.onGet(APIRoute.Offers).reply(200, TEST_OFFER_PREVIEWS);
    mockApi.onGet(APIRoute.Favorite).reply(200, []);
    mockApi.onDelete(APIRoute.Logout).reply(204);

    const store = createAppStore(undefined, api);
    await store.dispatch(loginAction({email: TEST_USER.email, password: 'a1'}));

    expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.Auth);
    expect(store.getState().user.loginStatus).toBe(RequestStatus.Success);
    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBe(TEST_USER.token);

    await store.dispatch(logoutAction());

    expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(store.getState().user.user).toBeNull();
    expect(store.getState().favorites.favorites).toEqual([]);
    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
  });

  it('sets login error on loginAction 400', async () => {
    mockApi.onPost(APIRoute.Login).reply(400, {message: 'Invalid password'});
    const store = createAppStore(undefined, api);

    await store.dispatch(loginAction({email: 'bad@example.com', password: 'x'}));

    expect(store.getState().user.loginStatus).toBe(RequestStatus.Error);
    expect(store.getState().user.loginError).toBe('Invalid password');
  });

  it('returns offer, nearby, reviews on 200 and not-found payload on 404', async () => {
    const offer = TEST_OFFERS[0];
    mockApi.onGet(`${APIRoute.Offers}/${offer.id}`).reply(200, offer);
    mockApi.onGet(`${APIRoute.Offers}/${offer.id}/nearby`).reply(200, TEST_OFFER_PREVIEWS);
    mockApi.onGet(`${APIRoute.Comments}/${offer.id}`).reply(200, TEST_REVIEWS);
    mockApi.onGet(`${APIRoute.Offers}/missing`).reply(404);

    const store = createAppStore(undefined, api);
    const offerResult = await store.dispatch(fetchOfferAction(offer.id));
    const nearbyResult = await store.dispatch(fetchNearbyOffersAction(offer.id));
    const reviewsResult = await store.dispatch(fetchOfferReviewsAction(offer.id));
    const missingResult = await store.dispatch(fetchOfferAction('missing'));

    expect(offerResult.payload).toEqual(offer);
    expect(nearbyResult.payload).toEqual(TEST_OFFER_PREVIEWS);
    expect(reviewsResult.payload).toEqual(TEST_REVIEWS);
    expect(fetchOfferAction.rejected.match(missingResult)).toBe(true);
    if (fetchOfferAction.rejected.match(missingResult)) {
      expect(missingResult.payload?.kind).toBe('not-found');
    }
  });

  it('prepends created review on postReviewAction 201', async () => {
    const offer = TEST_OFFERS[0];
    const createdReview = {
      id: 'review-new',
      date: '2026-12-22T12:00:00.000Z',
      user: {name: TEST_USER.name, avatarUrl: TEST_USER.avatarUrl, isPro: TEST_USER.isPro},
      comment: 'Great place to stay near the river with quiet streets.',
      rating: 5,
    };
    mockApi.onPost(`${APIRoute.Comments}/${offer.id}`).reply(201, createdReview);

    const store = createAppStore(undefined, api);
    store.dispatch(setOfferDetails({offer, nearby: [], reviews: TEST_REVIEWS}));

    await store.dispatch(
      postReviewAction({
        offerId: offer.id,
        comment: createdReview.comment,
        rating: createdReview.rating,
      }),
    );

    expect(store.getState().offerDetails.reviews[0]).toEqual(createdReview);
    expect(store.getState().offerDetails.reviews).toHaveLength(TEST_REVIEWS.length + 1);
  });

  it('loads favorites on 200 and stores error on 500', async () => {
    const favorites = TEST_OFFER_PREVIEWS.filter((item) => item.isFavorite);
    mockApi.onGet(APIRoute.Favorite).reply(200, favorites);

    const store = createAppStore(undefined, api);
    await store.dispatch(fetchFavoritesAction());

    expect(store.getState().favorites.status).toBe(RequestStatus.Success);
    expect(store.getState().favorites.favorites).toEqual(favorites);

    mockApi.reset();
    mockApi.onGet(APIRoute.Favorite).reply(500, {message: 'Favorites unavailable'});
    await store.dispatch(fetchFavoritesAction());

    expect(store.getState().favorites.status).toBe(RequestStatus.Error);
    expect(store.getState().favorites.error).toBe('Favorites unavailable');
  });

  it('syncs offers, favorites, and offerDetails on toggleFavoriteAction and treats 409/404 as converged', async () => {
    const target = TEST_OFFER_PREVIEWS[0];
    const addedOffer = {...target, isFavorite: true};
    const removedOffer = {...target, isFavorite: false};

    mockApi.onPost(`${APIRoute.Favorite}/${target.id}/1`).reply(201, addedOffer);
    mockApi.onPost(`${APIRoute.Favorite}/${target.id}/0`).reply(200, removedOffer);

    const store = createAppStore(undefined, api);
    store.dispatch(setOffers([target]));
    store.dispatch(setOfferDetails({offer: TEST_OFFERS[0], nearby: [target], reviews: []}));

    await store.dispatch(toggleFavoriteAction({offerId: target.id, isFavorite: true}));
    expect(store.getState().offers.offers[0]?.isFavorite).toBe(true);
    expect(store.getState().favorites.favorites).toEqual([addedOffer]);
    expect(store.getState().offerDetails.offer?.isFavorite).toBe(true);
    expect(store.getState().offerDetails.nearby[0]?.isFavorite).toBe(true);

    await store.dispatch(toggleFavoriteAction({offerId: target.id, isFavorite: false}));
    expect(store.getState().offers.offers[0]?.isFavorite).toBe(false);
    expect(store.getState().favorites.favorites).toEqual([]);
    expect(store.getState().offerDetails.offer?.isFavorite).toBe(false);

    mockApi.reset();
    mockApi.onPost(`${APIRoute.Favorite}/${target.id}/1`).reply(409);
    mockApi.onPost(`${APIRoute.Favorite}/${target.id}/0`).reply(404);

    const addConflict = await store.dispatch(
      toggleFavoriteAction({offerId: target.id, isFavorite: true}),
    );
    expect(toggleFavoriteAction.fulfilled.match(addConflict)).toBe(true);
    expect(store.getState().offers.offers[0]?.isFavorite).toBe(true);

    const removeMissing = await store.dispatch(
      toggleFavoriteAction({offerId: target.id, isFavorite: false}),
    );
    expect(toggleFavoriteAction.fulfilled.match(removeMissing)).toBe(true);
    expect(store.getState().offers.offers[0]?.isFavorite).toBe(false);

    mockApi.reset();
    mockApi.onPost(`${APIRoute.Favorite}/${target.id}/1`).reply(500, {message: 'Server failed'});
    const failed = await store.dispatch(
      toggleFavoriteAction({offerId: target.id, isFavorite: true}),
    );
    expect(toggleFavoriteAction.rejected.match(failed)).toBe(true);
    if (toggleFavoriteAction.rejected.match(failed)) {
      expect(failed.payload).toBe('Server failed');
    }
  });
});
