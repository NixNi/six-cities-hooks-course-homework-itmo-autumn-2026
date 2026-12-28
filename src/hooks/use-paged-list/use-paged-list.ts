import {useCallback, useEffect, useState} from 'react';
import type {RefCallback} from 'react';

export interface UsePagedListResult<T> {
  visibleItems: T[];
  pageCount: number;
  hasMore: boolean;
  sentinelRef: RefCallback<HTMLElement>;
  loadMore: () => void;
}

interface PagedListState {
  resetKey: string;
  count: number;
}

const pageCountCache = new Map<string, number>();

export function clearPagedListCache(): void {
  pageCountCache.clear();
}

export function usePagedList<T>(
  items: readonly T[],
  pageSize: number,
  resetKey: string,
): UsePagedListResult<T> {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safePageSize));
  const [state, setState] = useState<PagedListState>(() => ({
    resetKey,
    count: pageCountCache.get(resetKey) ?? 1,
  }));
  const [sentinelNode, setSentinelNode] = useState<HTMLElement | null>(null);

  const rawPageCount = state.resetKey === resetKey ? state.count : 1;
  const pageCount = Math.min(rawPageCount, totalPages);
  const hasMore = pageCount < totalPages;
  const visibleItems = items.slice(0, pageCount * safePageSize);

  const loadMore = useCallback(() => {
    setState((prev) => {
      const currentCount = prev.resetKey === resetKey ? prev.count : 1;
      const nextCount = Math.min(currentCount + 1, totalPages);
      pageCountCache.set(resetKey, nextCount);
      return {resetKey, count: nextCount};
    });
  }, [resetKey, totalPages]);

  const sentinelRef = useCallback((node: HTMLElement | null) => {
    setSentinelNode(node);
  }, []);

  useEffect(() => {
    pageCountCache.set(resetKey, pageCount);
  }, [resetKey, pageCount]);

  useEffect(() => {
    if (!sentinelNode || !hasMore || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        loadMore();
      }
    });

    observer.observe(sentinelNode);

    return () => {
      observer.disconnect();
    };
  }, [sentinelNode, hasMore, loadMore]);

  return {
    visibleItems,
    pageCount,
    hasMore,
    sentinelRef,
    loadMore,
  };
}
