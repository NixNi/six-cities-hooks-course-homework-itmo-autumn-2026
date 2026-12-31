import {describe, expect, it} from 'vitest';
import {RequestStatus} from '../const';
import {TEST_OFFER_PREVIEWS} from '../test-utils/fixtures';
import {fetchFavoritesAction, logoutAction, toggleFavoriteAction} from './api-actions';
import {
  clearFavoriteError,
  favoritesReducer,
  initialState,
  setFavoriteError,
} from './favorites-slice';

describe('Reducer: favoritesSlice', () => {
  it('returns initial state when passed unknown action', () => {
    const result = favoritesReducer(undefined, {type: 'UNKNOWN_ACTION'});
    expect(result).toEqual(initialState);
  });

  it('sets and clears toastError', () => {
    const withError = favoritesReducer(initialState, setFavoriteError('Failed to save'));
    expect(withError.toastError).toBe('Failed to save');

    const cleared = favoritesReducer(withError, clearFavoriteError());
    expect(cleared.toastError).toBeNull();
  });

  it('handles fetchFavoritesAction pending, fulfilled, rejected, and aborted', () => {
    const pending = favoritesReducer(
      {...initialState, error: 'Old error'},
      fetchFavoritesAction.pending('req-1', undefined),
    );
    expect(pending.status).toBe(RequestStatus.Loading);
    expect(pending.error).toBeNull();

    const list = TEST_OFFER_PREVIEWS.filter((item) => item.isFavorite);
    const fulfilled = favoritesReducer(
      pending,
      fetchFavoritesAction.fulfilled(list, 'req-1', undefined),
    );
    expect(fulfilled.status).toBe(RequestStatus.Success);
    expect(fulfilled.favorites).toEqual(list);
    expect(fulfilled.error).toBeNull();

    const aborted = favoritesReducer(pending, {
      type: fetchFavoritesAction.rejected.type,
      payload: undefined,
      error: {name: 'AbortError', message: 'Aborted'},
      meta: {
        arg: undefined,
        requestId: 'req-abort',
        requestStatus: 'rejected',
        rejectedWithValue: false,
        aborted: true,
        condition: false,
      },
    });
    expect(aborted).toEqual(pending);

    const withPayload = favoritesReducer(
      pending,
      fetchFavoritesAction.rejected(new Error('HTTP 500'), 'req-2', undefined, 'Load failed'),
    );
    expect(withPayload.status).toBe(RequestStatus.Error);
    expect(withPayload.error).toBe('Load failed');

    const withFallback = favoritesReducer(pending, {
      type: fetchFavoritesAction.rejected.type,
      payload: undefined,
      error: {},
      meta: {
        arg: undefined,
        requestId: 'req-3',
        requestStatus: 'rejected',
        rejectedWithValue: false,
        aborted: false,
        condition: false,
      },
    });
    expect(withFallback.status).toBe(RequestStatus.Error);
    expect(withFallback.error).toBe('Could not load favorites. Please try again.');
  });

  it('adds, replaces, skips null offer (409), and removes on toggleFavoriteAction.fulfilled', () => {
    const offer = TEST_OFFER_PREVIEWS[0];
    const favOffer = {...offer, isFavorite: true};
    const updatedFavOffer = {...favOffer, title: 'Updated favorite title'};

    const added = favoritesReducer(
      initialState,
      toggleFavoriteAction.fulfilled(
        {offerId: offer.id, isFavorite: true, offer: favOffer},
        'req-1',
        {offerId: offer.id, isFavorite: true},
      ),
    );
    expect(added.favorites).toEqual([favOffer]);

    const replaced = favoritesReducer(
      added,
      toggleFavoriteAction.fulfilled(
        {offerId: offer.id, isFavorite: true, offer: updatedFavOffer},
        'req-2',
        {offerId: offer.id, isFavorite: true},
      ),
    );
    expect(replaced.favorites).toEqual([updatedFavOffer]);

    const convergedConflict = favoritesReducer(
      replaced,
      toggleFavoriteAction.fulfilled(
        {offerId: offer.id, isFavorite: true, offer: null},
        'req-3',
        {offerId: offer.id, isFavorite: true},
      ),
    );
    expect(convergedConflict.favorites).toEqual([updatedFavOffer]);

    const removed = favoritesReducer(
      convergedConflict,
      toggleFavoriteAction.fulfilled(
        {offerId: offer.id, isFavorite: false, offer: null},
        'req-4',
        {offerId: offer.id, isFavorite: false},
      ),
    );
    expect(removed.favorites).toEqual([]);
  });

  it('clears favorites and errors on logoutAction.fulfilled', () => {
    const filled = {
      favorites: TEST_OFFER_PREVIEWS.slice(0, 2),
      status: RequestStatus.Success,
      error: 'Old error',
      toastError: 'Toast error',
    };

    const result = favoritesReducer(
      filled,
      logoutAction.fulfilled(undefined, 'req-1', undefined),
    );
    expect(result).toEqual(initialState);
  });
});
