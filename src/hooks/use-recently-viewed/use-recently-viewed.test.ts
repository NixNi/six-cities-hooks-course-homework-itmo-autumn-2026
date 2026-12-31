import {act, renderHook} from '@testing-library/react';
import {beforeEach, describe, expect, it} from 'vitest';
import {VARIANT_CONFIG} from '../../const';
import {TEST_OFFER_PREVIEWS} from '../../test-utils/fixtures';
import {RECENT_STORAGE_KEY, useRecentlyViewed} from './use-recently-viewed';

describe('Hook: useRecentlyViewed', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts empty and adds items newest-first without duplicates up to recentCount', () => {
    const [first, second, third, fourth] = TEST_OFFER_PREVIEWS;
    const {result} = renderHook(() => useRecentlyViewed());

    expect(result.current.recentItems).toEqual([]);

    act(() => {
      result.current.addRecent(first);
      result.current.addRecent(second);
    });
    expect(result.current.recentItems.map((item) => item.id)).toEqual([second.id, first.id]);

    act(() => {
      result.current.addRecent(first);
    });
    expect(result.current.recentItems.map((item) => item.id)).toEqual([first.id, second.id]);

    act(() => {
      result.current.addRecent(third);
      result.current.addRecent(fourth);
    });
    expect(result.current.recentItems).toHaveLength(VARIANT_CONFIG.recentCount);
    expect(result.current.recentItems.map((item) => item.id)).toEqual([
      fourth.id,
      third.id,
      first.id,
    ]);
  });

  it('persists items in localStorage across remount and clears them on clearRecent', () => {
    const [first, second] = TEST_OFFER_PREVIEWS;
    const initial = renderHook(() => useRecentlyViewed());

    act(() => {
      initial.result.current.addRecent(first);
      initial.result.current.addRecent(second);
    });
    initial.unmount();

    const remounted = renderHook(() => useRecentlyViewed());
    expect(remounted.result.current.recentItems.map((item) => item.id)).toEqual([
      second.id,
      first.id,
    ]);

    act(() => {
      remounted.result.current.clearRecent();
    });
    expect(remounted.result.current.recentItems).toEqual([]);
    expect(window.localStorage.getItem(RECENT_STORAGE_KEY)).toBeNull();
  });

  it('falls back to empty list for corrupted or invalid stored data', () => {
    window.localStorage.setItem(RECENT_STORAGE_KEY, '{not-json');
    const broken = renderHook(() => useRecentlyViewed());
    expect(broken.result.current.recentItems).toEqual([]);
    broken.unmount();

    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify([{id: 'bad'}]));
    const invalidShape = renderHook(() => useRecentlyViewed());
    expect(invalidShape.result.current.recentItems).toEqual([]);
    invalidShape.unmount();

    window.localStorage.setItem(
      RECENT_STORAGE_KEY,
      JSON.stringify([{...TEST_OFFER_PREVIEWS[0], location: {latitude: 1}}]),
    );
    const invalidLocation = renderHook(() => useRecentlyViewed());
    expect(invalidLocation.result.current.recentItems).toEqual([]);
  });

  it('synchronizes two hook instances in the same tab on addRecent and clearRecent', () => {
    const [first] = TEST_OFFER_PREVIEWS;
    const hookA = renderHook(() => useRecentlyViewed());
    const hookB = renderHook(() => useRecentlyViewed());

    act(() => {
      hookB.result.current.addRecent(first);
    });
    expect(hookA.result.current.recentItems.map((item) => item.id)).toEqual([first.id]);

    act(() => {
      hookB.result.current.clearRecent();
    });
    expect(hookA.result.current.recentItems).toEqual([]);
  });
});
