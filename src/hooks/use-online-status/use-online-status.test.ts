import {act, renderHook} from '@testing-library/react';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {useOnlineStatus} from './use-online-status';

function setNavigatorOnline(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', {
    value,
    configurable: true,
  });
}

describe('Hook: useOnlineStatus', () => {
  afterEach(() => {
    setNavigatorOnline(true);
  });

  it('returns current navigator.onLine value and reacts to offline/online events', () => {
    setNavigatorOnline(true);
    const {result} = renderHook(() => useOnlineStatus());

    expect(result.current).toBe(true);

    act(() => {
      setNavigatorOnline(false);
      window.dispatchEvent(new Event('offline'));
    });
    expect(result.current).toBe(false);

    act(() => {
      setNavigatorOnline(true);
      window.dispatchEvent(new Event('online'));
    });
    expect(result.current).toBe(true);
  });

  it('removes online and offline listeners on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const {unmount} = renderHook(() => useOnlineStatus());

    unmount();

    const removedEvents = removeSpy.mock.calls.map(([eventName]) => eventName);
    expect(removedEvents).toContain('online');
    expect(removedEvents).toContain('offline');
    removeSpy.mockRestore();
  });

  it('returns true on server snapshot during SSR', () => {
    function ServerProbe() {
      return createElement('span', null, String(useOnlineStatus()));
    }

    expect(renderToString(createElement(ServerProbe))).toContain('true');
  });
});
