import {act, renderHook} from '@testing-library/react';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {afterEach, describe, expect, it} from 'vitest';
import {MEDIA_QUERIES} from '../../const';
import {setupMatchMediaMock} from '../../test-utils/mock-match-media';
import type {MockMatchMediaController} from '../../test-utils/mock-match-media';
import {useMediaQuery} from './use-media-query';

describe('Hook: useMediaQuery', () => {
  let controller: MockMatchMediaController | undefined;

  afterEach(() => {
    controller?.restore();
    controller = undefined;
  });

  it('returns initial match state and updates on media query change event', () => {
    controller = setupMatchMediaMock({[MEDIA_QUERIES.mobile]: true});

    const {result} = renderHook(() => useMediaQuery(MEDIA_QUERIES.mobile));
    expect(result.current).toBe(true);

    act(() => {
      controller?.setMatches(MEDIA_QUERIES.mobile, false);
    });
    expect(result.current).toBe(false);
  });

  it('updates match state when query argument changes', () => {
    const tabletQuery = '(max-width: 1143px)';
    controller = setupMatchMediaMock({
      [MEDIA_QUERIES.mobile]: false,
      [tabletQuery]: true,
    });

    const {result, rerender} = renderHook(
      ({query}) => useMediaQuery(query),
      {initialProps: {query: MEDIA_QUERIES.mobile}},
    );

    expect(result.current).toBe(false);

    rerender({query: tabletQuery});
    expect(result.current).toBe(true);
  });

  it('returns false safely when window.matchMedia is unavailable', () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: undefined,
    });

    const {result} = renderHook(() => useMediaQuery(MEDIA_QUERIES.mobile));
    expect(result.current).toBe(false);

    if (descriptor) {
      Object.defineProperty(window, 'matchMedia', descriptor);
    }
  });

  it('unsubscribes from change listener on unmount and query change', () => {
    const tabletQuery = '(max-width: 1143px)';
    controller = setupMatchMediaMock({
      [MEDIA_QUERIES.mobile]: true,
      [tabletQuery]: false,
    });

    const {rerender, unmount} = renderHook(
      ({query}) => useMediaQuery(query),
      {initialProps: {query: MEDIA_QUERIES.mobile}},
    );

    expect(controller.getListenerCount(MEDIA_QUERIES.mobile)).toBe(1);

    rerender({query: tabletQuery});
    expect(controller.removeSpy).toHaveBeenCalledWith(MEDIA_QUERIES.mobile);
    expect(controller.getListenerCount(MEDIA_QUERIES.mobile)).toBe(0);
    expect(controller.getListenerCount(tabletQuery)).toBe(1);

    unmount();
    expect(controller.removeSpy).toHaveBeenCalledWith(tabletQuery);
    expect(controller.getListenerCount(tabletQuery)).toBe(0);
  });

  it('returns false on server snapshot during SSR', () => {
    function ServerProbe() {
      return createElement('span', null, String(useMediaQuery(MEDIA_QUERIES.mobile)));
    }

    expect(renderToString(createElement(ServerProbe))).toContain('false');
  });
});
