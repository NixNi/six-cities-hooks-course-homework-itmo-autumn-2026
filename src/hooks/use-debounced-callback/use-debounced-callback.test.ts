import {renderHook} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {VARIANT_CONFIG} from '../../const';
import {useDebouncedCallback} from './use-debounced-callback';

describe('Hook: useDebouncedCallback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('invokes callback only after delay with the latest arguments', () => {
    const callback = vi.fn<(query: string) => void>();
    const {result} = renderHook(() =>
      useDebouncedCallback(callback, VARIANT_CONFIG.searchDelayMs),
    );

    result.current('a');
    vi.advanceTimersByTime(150);
    result.current('amsterdam');
    vi.advanceTimersByTime(VARIANT_CONFIG.searchDelayMs - 1);
    expect(callback).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith('amsterdam');
  });

  it('cancels pending invocation when cancel is called', () => {
    const callback = vi.fn<(query: string) => void>();
    const {result} = renderHook(() =>
      useDebouncedCallback(callback, VARIANT_CONFIG.searchDelayMs),
    );

    result.current('paris');
    vi.advanceTimersByTime(100);
    result.current.cancel();
    vi.advanceTimersByTime(VARIANT_CONFIG.searchDelayMs);

    expect(callback).not.toHaveBeenCalled();
  });

  it('invokes pending call immediately on flush and ignores flush when idle', () => {
    const callback = vi.fn<(query: string) => void>();
    const {result} = renderHook(() =>
      useDebouncedCallback(callback, VARIANT_CONFIG.searchDelayMs),
    );

    result.current.flush();
    expect(callback).not.toHaveBeenCalled();

    result.current('cologne');
    result.current.flush();
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith('cologne');

    vi.advanceTimersByTime(VARIANT_CONFIG.searchDelayMs);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('cancels pending invocation on unmount', () => {
    const callback = vi.fn<(query: string) => void>();
    const {result, unmount} = renderHook(() =>
      useDebouncedCallback(callback, VARIANT_CONFIG.searchDelayMs),
    );

    result.current('house');
    unmount();
    vi.advanceTimersByTime(VARIANT_CONFIG.searchDelayMs);

    expect(callback).not.toHaveBeenCalled();
  });
});
