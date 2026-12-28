import {renderHook} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {clearScrollPositions, useScrollRestoration} from './use-scroll-restoration';

describe('Hook: useScrollRestoration', () => {
  const scrollToSpy = vi.fn();

  beforeEach(() => {
    clearScrollPositions();
    scrollToSpy.mockClear();
    Object.defineProperty(window, 'scrollY', {value: 0, writable: true, configurable: true});
    vi.stubGlobal('scrollTo', scrollToSpy);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('saves scroll position on scroll event and restores it on remount', () => {
    const {unmount} = renderHook(() => {
      useScrollRestoration('main', true, true);
    });

    Object.defineProperty(window, 'scrollY', {value: 420, writable: true, configurable: true});
    window.dispatchEvent(new Event('scroll'));
    unmount();

    renderHook(() => {
      useScrollRestoration('main', true, true);
    });

    expect(scrollToSpy).toHaveBeenCalledWith(0, 420);
  });
});
