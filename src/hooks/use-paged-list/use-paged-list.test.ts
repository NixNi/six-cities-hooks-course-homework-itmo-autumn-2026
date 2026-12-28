import {act, renderHook} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {VARIANT_CONFIG} from '../../const';
import {clearPagedListCache, usePagedList} from './use-paged-list';

interface Item {
  id: string;
  isFavorite: boolean;
}

function makeItems(count: number): Item[] {
  return Array.from({length: count}, (_unused, index) => ({
    id: `item-${String(index + 1)}`,
    isFavorite: false,
  }));
}

let lastObserverCallback: IntersectionObserverCallback | null = null;
const disconnectMock = vi.fn();
const observeMock = vi.fn();

class MockIntersectionObserver {
  constructor(callback: IntersectionObserverCallback) {
    lastObserverCallback = callback;
  }

  observe = observeMock;
  unobserve = vi.fn();
  disconnect = disconnectMock;
  takeRecords = () => [];
  root = null;
  rootMargin = '';
  scrollMargin = '';
  thresholds = [];
}

function createFakeObserver(): IntersectionObserver {
  return {
    observe: observeMock,
    unobserve: vi.fn(),
    disconnect: disconnectMock,
    takeRecords: () => [],
    root: null,
    rootMargin: '',
    scrollMargin: '',
    thresholds: [],
  };
}

describe('Hook: usePagedList', () => {
  beforeEach(() => {
    clearPagedListCache();
    lastObserverCallback = null;
    disconnectMock.mockClear();
    observeMock.mockClear();
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows first page of variant pageSize and loads next page on intersection', () => {
    const items = makeItems(10);
    const sentinel = document.createElement('div');

    const {result} = renderHook(
      ({list, resetKey}: {list: Item[]; resetKey: string}) =>
        usePagedList(list, VARIANT_CONFIG.pageSize, resetKey),
      {initialProps: {list: items, resetKey: 'Paris|popular|'}},
    );

    expect(result.current.visibleItems).toHaveLength(VARIANT_CONFIG.pageSize);
    expect(result.current.pageCount).toBe(1);
    expect(result.current.hasMore).toBe(true);

    act(() => {
      result.current.sentinelRef(sentinel);
    });

    expect(observeMock).toHaveBeenCalledWith(sentinel);

    act(() => {
      const nonIntersecting: Partial<IntersectionObserverEntry> = {isIntersecting: false};
      lastObserverCallback?.(
        [nonIntersecting as IntersectionObserverEntry],
        createFakeObserver(),
      );
    });
    expect(result.current.pageCount).toBe(1);

    act(() => {
      const fakeEntry: Partial<IntersectionObserverEntry> = {isIntersecting: true};
      lastObserverCallback?.(
        [fakeEntry as IntersectionObserverEntry],
        createFakeObserver(),
      );
    });

    expect(result.current.pageCount).toBe(2);
    expect(result.current.visibleItems).toHaveLength(VARIANT_CONFIG.pageSize * 2);
  });

  it('resets pageCount when resetKey changes, but keeps it when only items change', () => {
    const items = makeItems(10);
    const {result, rerender} = renderHook(
      ({list, resetKey}: {list: Item[]; resetKey: string}) =>
        usePagedList(list, VARIANT_CONFIG.pageSize, resetKey),
      {initialProps: {list: items, resetKey: 'Paris|popular|'}},
    );

    act(() => {
      result.current.loadMore();
    });
    expect(result.current.pageCount).toBe(2);

    const toggledItems = items.map((item, idx) =>
      idx === 0 ? {...item, isFavorite: true} : item,
    );
    rerender({list: toggledItems, resetKey: 'Paris|popular|'});
    expect(result.current.pageCount).toBe(2);

    rerender({list: toggledItems, resetKey: 'Amsterdam|popular|'});
    expect(result.current.pageCount).toBe(1);
    expect(result.current.visibleItems).toHaveLength(VARIANT_CONFIG.pageSize);
  });

  it('restores pageCount on remount with the same resetKey and disconnects observer on unmount', () => {
    const items = makeItems(12);
    const sentinel = document.createElement('div');
    const {result, unmount} = renderHook(() =>
      usePagedList(items, VARIANT_CONFIG.pageSize, 'Paris|price-asc|'),
    );

    act(() => {
      result.current.sentinelRef(sentinel);
    });
    act(() => {
      result.current.loadMore();
      result.current.loadMore();
    });
    expect(result.current.pageCount).toBe(3);

    unmount();
    expect(disconnectMock).toHaveBeenCalled();

    const remounted = renderHook(() =>
      usePagedList(items, VARIANT_CONFIG.pageSize, 'Paris|price-asc|'),
    );
    expect(remounted.result.current.pageCount).toBe(3);
    expect(remounted.result.current.visibleItems).toHaveLength(12);
    expect(remounted.result.current.hasMore).toBe(false);
  });
});
