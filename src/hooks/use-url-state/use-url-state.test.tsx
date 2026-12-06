import {act, renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {MemoryRouter, useLocation} from 'react-router';
import {describe, expect, it} from 'vitest';
import {DEFAULT_SORT_TYPE, SortType} from '../../const';
import {parseSortType} from '../../utils/sort';
import {useUrlState} from './use-url-state';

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
});
