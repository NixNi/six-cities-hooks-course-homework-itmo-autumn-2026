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

  it('waits until both isReady and isActive are true before restoring scroll', () => {
    const first = renderHook(() => {
      useScrollRestoration('main', true, true);
    });
    Object.defineProperty(window, 'scrollY', {value: 640, writable: true, configurable: true});
    window.dispatchEvent(new Event('scroll'));
    first.unmount();

    const {rerender} = renderHook(
      ({isReady, isActive}: {isReady: boolean; isActive: boolean}) => {
        useScrollRestoration('main', isReady, isActive);
      },
      {initialProps: {isReady: false, isActive: true}},
    );

    expect(scrollToSpy).not.toHaveBeenCalled();

    rerender({isReady: true, isActive: false});
    expect(scrollToSpy).not.toHaveBeenCalled();

    rerender({isReady: true, isActive: true});
    expect(scrollToSpy).toHaveBeenCalledWith(0, 640);
  });
});
