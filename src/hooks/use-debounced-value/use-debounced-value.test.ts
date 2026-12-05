import {act, renderHook} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {VARIANT_CONFIG} from '../../const';
import {useDebouncedValue} from './use-debounced-value';

describe('Hook: useDebouncedValue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns initial value immediately and updates only after delay', () => {
    const {result, rerender} = renderHook(
      ({value}) => useDebouncedValue(value, VARIANT_CONFIG.searchDelayMs),
      {initialProps: {value: 'paris'}},
    );

    expect(result.current).toBe('paris');

    rerender({value: 'amsterdam'});
    expect(result.current).toBe('paris');

    act(() => {
      vi.advanceTimersByTime(VARIANT_CONFIG.searchDelayMs - 1);
    });
    expect(result.current).toBe('paris');

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe('amsterdam');
  });

  it('restarts timer on rapid updates and applies only the latest value', () => {
    const {result, rerender} = renderHook(
      ({value}) => useDebouncedValue(value, VARIANT_CONFIG.searchDelayMs),
      {initialProps: {value: ''}},
    );

    rerender({value: 'a'});
    act(() => {
      vi.advanceTimersByTime(150);
    });

    rerender({value: 'am'});
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(result.current).toBe('');

    rerender({value: 'ams'});
    act(() => {
      vi.advanceTimersByTime(VARIANT_CONFIG.searchDelayMs);
    });
    expect(result.current).toBe('ams');
  });

  it('clears pending timer on unmount', () => {
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');
    const {rerender, unmount} = renderHook(
      ({value}) => useDebouncedValue(value, VARIANT_CONFIG.searchDelayMs),
      {initialProps: {value: 'initial'}},
    );

    rerender({value: 'updated'});
    unmount();

    expect(clearTimeoutSpy).toHaveBeenCalled();
    clearTimeoutSpy.mockRestore();
  });
});
