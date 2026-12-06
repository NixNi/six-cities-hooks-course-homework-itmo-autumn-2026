import {act, renderHook} from '@testing-library/react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {VARIANT_CONFIG} from '../../const';
import {usePersistentState} from './use-persistent-state';

interface DraftData {
  rating: number;
  comment: string;
}

const INITIAL_DRAFT: DraftData = {rating: 0, comment: ''};
const OFFER_1_KEY = `${VARIANT_CONFIG.storagePrefix}-draft-offer-1`;

function isDraftData(value: unknown): value is DraftData {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (
    'rating' in value &&
    'comment' in value &&
    typeof value.rating === 'number' &&
    typeof value.comment === 'string'
  );
}

describe('Hook: usePersistentState', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('restores valid data from localStorage on mount', () => {
    const saved: DraftData = {rating: 4, comment: 'Saved review draft'};
    window.localStorage.setItem(OFFER_1_KEY, JSON.stringify(saved));

    const {result} = renderHook(() =>
      usePersistentState(OFFER_1_KEY, INITIAL_DRAFT, isDraftData),
    );

    expect(result.current[0]).toEqual(saved);
  });

  it('falls back to initialValue on corrupt JSON or invalid shape', () => {
    window.localStorage.setItem(OFFER_1_KEY, '{not valid json');

    const {result: corruptResult} = renderHook(() =>
      usePersistentState(OFFER_1_KEY, INITIAL_DRAFT, isDraftData),
    );
    expect(corruptResult.current[0]).toEqual(INITIAL_DRAFT);

    window.localStorage.setItem(OFFER_1_KEY, JSON.stringify({rating: 'five', comment: 123}));

    const {result: invalidResult} = renderHook(() =>
      usePersistentState(OFFER_1_KEY, INITIAL_DRAFT, isDraftData),
    );
    expect(invalidResult.current[0]).toEqual(INITIAL_DRAFT);
  });

  it('writes direct and functional updates to localStorage and removes on removeValue', () => {
    const {result} = renderHook(() =>
      usePersistentState(OFFER_1_KEY, INITIAL_DRAFT, isDraftData),
    );

    act(() => {
      result.current[1]({rating: 5, comment: 'First draft'});
    });
    expect(result.current[0]).toEqual({rating: 5, comment: 'First draft'});
    expect(window.localStorage.getItem(OFFER_1_KEY)).toBe(
      JSON.stringify({rating: 5, comment: 'First draft'}),
    );

    const appendComment = (prev: DraftData): DraftData => ({...prev, comment: 'Updated draft'});
    act(() => {
      result.current[1](appendComment);
    });
    expect(result.current[0]).toEqual({rating: 5, comment: 'Updated draft'});

    act(() => {
      result.current[2]();
    });
    expect(result.current[0]).toEqual(INITIAL_DRAFT);
    expect(window.localStorage.getItem(OFFER_1_KEY)).toBeNull();
  });

  it('does not crash when localStorage throws errors', () => {
    const throwError = () => {
      throw new Error('Storage access error');
    };
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(throwError);
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(throwError);
    const removeItemSpy = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(throwError);

    const {result} = renderHook(() =>
      usePersistentState(OFFER_1_KEY, INITIAL_DRAFT, isDraftData),
    );
    expect(result.current[0]).toEqual(INITIAL_DRAFT);

    act(() => {
      result.current[1]({rating: 3, comment: 'Survives write failure'});
    });
    expect(result.current[0]).toEqual({rating: 3, comment: 'Survives write failure'});

    act(() => {
      result.current[2]();
    });
    expect(result.current[0]).toEqual(INITIAL_DRAFT);

    getItemSpy.mockRestore();
    setItemSpy.mockRestore();
    removeItemSpy.mockRestore();
  });

  it('syncs state across tabs via window storage event and ignores unrelated keys', () => {
    const {result} = renderHook(() =>
      usePersistentState(OFFER_1_KEY, INITIAL_DRAFT, isDraftData),
    );

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'other-key',
          newValue: JSON.stringify({rating: 1, comment: 'Ignored'}),
        }),
      );
    });
    expect(result.current[0]).toEqual(INITIAL_DRAFT);

    const synced: DraftData = {rating: 4, comment: 'Synced from another tab'};
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: OFFER_1_KEY,
          newValue: JSON.stringify(synced),
        }),
      );
    });
    expect(result.current[0]).toEqual(synced);

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: OFFER_1_KEY,
          newValue: null,
        }),
      );
    });
    expect(result.current[0]).toEqual(INITIAL_DRAFT);
  });

  it('isolates drafts across key changes without leaking or overwriting another offer draft', () => {
    const offer2Key = `${VARIANT_CONFIG.storagePrefix}-draft-offer-2`;
    const offer3Key = `${VARIANT_CONFIG.storagePrefix}-draft-offer-3`;
    const offer2Draft: DraftData = {rating: 5, comment: 'Draft saved for offer 2'};
    window.localStorage.setItem(offer2Key, JSON.stringify(offer2Draft));

    const {result, rerender} = renderHook(
      ({storageKey}) => usePersistentState(storageKey, INITIAL_DRAFT, isDraftData),
      {initialProps: {storageKey: OFFER_1_KEY}},
    );

    act(() => {
      result.current[1]({rating: 2, comment: 'Draft typed for offer 1'});
    });
    expect(result.current[0]).toEqual({rating: 2, comment: 'Draft typed for offer 1'});

    rerender({storageKey: offer2Key});
    expect(result.current[0]).toEqual(offer2Draft);
    expect(window.localStorage.getItem(offer2Key)).toBe(JSON.stringify(offer2Draft));

    rerender({storageKey: offer3Key});
    expect(result.current[0]).toEqual(INITIAL_DRAFT);
  });
});
