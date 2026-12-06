import {act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {MemoryRouter, useLocation, useNavigate} from 'react-router';
import {describe, expect, it} from 'vitest';
import {DEFAULT_SORT_TYPE, SortType} from '../../const';
import {parseSortType} from '../../utils/sort';
import {useUrlState} from './use-url-state';

const parseSearchQuery = (raw: string | null): string => raw ?? '';

function createWrapper(initialEntries: string[]) {
  return function Wrapper({children}: {children: ReactNode}) {
    return <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>;
  };
}

describe('Hook: useUrlState', () => {
  it('reads valid parameter from URL and falls back to default on invalid or missing value', () => {
    const {result: validResult} = renderHook(
      () => useUrlState('sort', DEFAULT_SORT_TYPE, parseSortType),
      {wrapper: createWrapper(['/?sort=price-asc'])},
    );
    expect(validResult.current[0]).toBe(SortType.PriceAsc);

    const {result: invalidResult} = renderHook(
      () => useUrlState('sort', DEFAULT_SORT_TYPE, parseSortType),
      {wrapper: createWrapper(['/?sort=invalid-value'])},
    );
    expect(invalidResult.current[0]).toBe(SortType.Popular);

    const {result: missingResult} = renderHook(
      () => useUrlState('sort', DEFAULT_SORT_TYPE, parseSortType),
      {wrapper: createWrapper(['/'])},
    );
    expect(missingResult.current[0]).toBe(SortType.Popular);
  });

  it('writes parameter to URL, deletes default value, and preserves unrelated query params', () => {
    const {result} = renderHook(
      () => ({
        sortState: useUrlState('sort', DEFAULT_SORT_TYPE, parseSortType),
        location: useLocation(),
      }),
      {wrapper: createWrapper(['/?q=house'])},
    );

    expect(result.current.sortState[0]).toBe(SortType.Popular);

    act(() => {
      result.current.sortState[1](SortType.PriceDesc);
    });
    expect(result.current.sortState[0]).toBe(SortType.PriceDesc);
    expect(result.current.location.search).toBe('?q=house&sort=price-desc');

    act(() => {
      result.current.sortState[1](SortType.Popular);
    });
    expect(result.current.sortState[0]).toBe(SortType.Popular);
    expect(result.current.location.search).toBe('?q=house');
  });

  it('replaces history entry when replace is true and pushes when replace is false', async () => {
    const {result: replaceResult} = renderHook(
      () => ({
        queryState: useUrlState('q', '', parseSearchQuery, {replace: true}),
        location: useLocation(),
        navigate: useNavigate(),
      }),
      {wrapper: createWrapper(['/start', '/'])},
    );

    act(() => {
      replaceResult.current.queryState[1]('h');
      replaceResult.current.queryState[1]('ho');
      replaceResult.current.queryState[1]('house');
    });
    expect(replaceResult.current.location.search).toBe('?q=house');

    await act(async () => {
      await replaceResult.current.navigate(-1);
    });
    expect(replaceResult.current.location.pathname).toBe('/start');

    const {result: pushResult} = renderHook(
      () => ({
        sortState: useUrlState('sort', DEFAULT_SORT_TYPE, parseSortType, {replace: false}),
        location: useLocation(),
        navigate: useNavigate(),
      }),
      {wrapper: createWrapper(['/'])},
    );

    act(() => {
      pushResult.current.sortState[1](SortType.PriceAsc);
    });
    act(() => {
      pushResult.current.sortState[1](SortType.PriceDesc);
    });
    expect(pushResult.current.sortState[0]).toBe(SortType.PriceDesc);

    await act(async () => {
      await pushResult.current.navigate(-1);
    });
    expect(pushResult.current.sortState[0]).toBe(SortType.PriceAsc);

    await act(async () => {
      await pushResult.current.navigate(1);
    });
    expect(pushResult.current.sortState[0]).toBe(SortType.PriceDesc);
  });
});
