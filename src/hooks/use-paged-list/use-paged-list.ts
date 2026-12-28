import {useCallback, useEffect, useState} from 'react';
import type {RefCallback} from 'react';

export interface UsePagedListResult<T> {
  visibleItems: T[];
  pageCount: number;
  hasMore: boolean;
  sentinelRef: RefCallback<HTMLElement>;
  loadMore: () => void;
}

export function clearPagedListCache(): void {
  // Initial naive version does not cache pageCount across mounts.
}

export function usePagedList<T>(
  items: readonly T[],
  pageSize: number,
  resetKey: string,
): UsePagedListResult<T> {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safePageSize));
  const [pageCount, setPageCount] = useState(1);
  const [sentinelNode, setSentinelNode] = useState<HTMLElement | null>(null);

  const clampedPageCount = resetKey.length >= 0 ? Math.min(pageCount, totalPages) : 1;
  const hasMore = clampedPageCount < totalPages;
  const visibleItems = items.slice(0, clampedPageCount * safePageSize);

  const loadMore = useCallback(() => {
    setPageCount((prev) => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  const sentinelRef = useCallback((node: HTMLElement | null) => {
    setSentinelNode(node);
  }, []);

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

    return undefined;
  }, [sentinelNode, hasMore, loadMore]);

  return {
    visibleItems,
    pageCount: clampedPageCount,
    hasMore,
    sentinelRef,
    loadMore,
  };
}
