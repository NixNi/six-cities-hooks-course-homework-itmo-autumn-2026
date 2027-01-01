import type {LngLat} from '@yandex/ymaps3-types';
import {Activity, createElement} from 'react';
import {act, render, renderHook, waitFor} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {CITY_LOCATIONS} from '../../const';
import {TEST_OFFER_PREVIEWS as MOCK_OFFER_PREVIEWS} from '../../test-utils/fixtures';
import type {YandexMapEntity, YandexMapInstance, YandexMapsApi} from '../../vite-env';
import {useYandexMap} from './use-yandex-map';
import {resetYandexMapsLoader} from './yandex-maps-loader';

function createMockYmaps3() {
  const mapDestroy = vi.fn();
  const mapUpdate = vi.fn();
  const mapAddChild = vi.fn();
  const mapRemoveChild = vi.fn();
  const createdMaps: {
    container: HTMLElement;
    location: {center: LngLat; zoom: number};
  }[] = [];
  const createdMarkers: {
    coordinates: LngLat;
    element: HTMLElement;
  }[] = [];

  class MockYMap implements YandexMapInstance {
    update = mapUpdate;
    addChild = mapAddChild;
    removeChild = mapRemoveChild;
    destroy = mapDestroy;

    constructor(
      container: HTMLElement,
      props: {location: {center: LngLat; zoom: number}},
    ) {
      createdMaps.push({container, location: props.location});
    }
  }

  class MockYMapMarker implements YandexMapEntity {
    readonly coordinates: LngLat;
    readonly element: HTMLElement;
    update = vi.fn();

    constructor(props: {coordinates: LngLat}, element: HTMLElement) {
      this.coordinates = props.coordinates;
      this.element = element;
      createdMarkers.push({coordinates: props.coordinates, element});
    }
  }

  class MockLayer implements YandexMapEntity {
    update = vi.fn();
  }

  const api: YandexMapsApi = {
    ready: Promise.resolve(),
    YMap: MockYMap,
    YMapMarker: MockYMapMarker,
    YMapDefaultSchemeLayer: MockLayer,
    YMapDefaultFeaturesLayer: MockLayer,
  };

  return {
    api,
    mapDestroy,
    mapUpdate,
    mapAddChild,
    mapRemoveChild,
    createdMaps,
    createdMarkers,
  };
}

describe('Hook: useYandexMap', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    resetYandexMapsLoader();
    delete window.ymaps3;
    document.head.innerHTML = '';
    container = document.createElement('div');
  });

  afterEach(() => {
    delete window.ymaps3;
    resetYandexMapsLoader();
  });

  it('returns error status without loading script when API key is missing', () => {
    const containerRef = {current: container};
    const {result} = renderHook(() =>
      useYandexMap(containerRef, CITY_LOCATIONS.Paris, MOCK_OFFER_PREVIEWS, null, ''),
    );

    expect(result.current.status).toBe('error');
    expect(result.current.errorMessage).toContain('API key');
    expect(document.head.querySelectorAll('script')).toHaveLength(0);
  });

  it('returns error status when Yandex Maps script fails to load', async () => {
    const containerRef = {current: container};
    const {result} = renderHook(() =>
      useYandexMap(containerRef, CITY_LOCATIONS.Paris, MOCK_OFFER_PREVIEWS, null, 'test-key'),
    );

    const script = document.head.querySelector('script');
    expect(script).not.toBeNull();

    act(() => {
      script?.dispatchEvent(new Event('error'));
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current.errorMessage).toContain('Failed to load');
  });

  it('loads script only once across two simultaneous mounts', async () => {
    const mock = createMockYmaps3();
    const firstRef = {current: container};
    const secondRef = {current: document.createElement('div')};

    const first = renderHook(() =>
      useYandexMap(firstRef, CITY_LOCATIONS.Paris, MOCK_OFFER_PREVIEWS, null, 'test-key'),
    );
    const second = renderHook(() =>
      useYandexMap(secondRef, CITY_LOCATIONS.Amsterdam, MOCK_OFFER_PREVIEWS, null, 'test-key'),
    );

    const scripts = document.head.querySelectorAll('script');
    expect(scripts).toHaveLength(1);

    window.ymaps3 = mock.api;
    act(() => {
      scripts[0].dispatchEvent(new Event('load'));
    });

    await waitFor(() => {
      expect(first.result.current.status).toBe('ready');
      expect(second.result.current.status).toBe('ready');
    });
    expect(mock.createdMaps).toHaveLength(2);
  });

  it('creates map once with [longitude, latitude] and updates location and markers without recreating map', async () => {
    const mock = createMockYmaps3();
    window.ymaps3 = mock.api;
    const containerRef = {current: container};

    const {result, rerender} = renderHook(
      ({city, activeOfferId}) =>
        useYandexMap(containerRef, city, MOCK_OFFER_PREVIEWS, activeOfferId, 'test-key'),
      {
        initialProps: {
          city: CITY_LOCATIONS.Paris,
          activeOfferId: null as string | null,
        },
      },
    );

    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });

    expect(mock.createdMaps).toHaveLength(1);
    expect(mock.createdMaps[0].location).toEqual({
      center: [CITY_LOCATIONS.Paris.location.longitude, CITY_LOCATIONS.Paris.location.latitude],
      zoom: CITY_LOCATIONS.Paris.location.zoom,
    });
    expect(mock.mapAddChild).toHaveBeenCalledTimes(MOCK_OFFER_PREVIEWS.length);

    rerender({city: CITY_LOCATIONS.Paris, activeOfferId: MOCK_OFFER_PREVIEWS[0].id});
    expect(mock.createdMaps).toHaveLength(1);
    expect(mock.mapRemoveChild).toHaveBeenCalledTimes(MOCK_OFFER_PREVIEWS.length);

    const activeMarker = mock.createdMarkers[MOCK_OFFER_PREVIEWS.length];
    expect(activeMarker.coordinates).toEqual([
      MOCK_OFFER_PREVIEWS[0].location.longitude,
      MOCK_OFFER_PREVIEWS[0].location.latitude,
    ]);
    expect(activeMarker.element.className).toContain('map__pin--active');

    rerender({city: CITY_LOCATIONS.Amsterdam, activeOfferId: MOCK_OFFER_PREVIEWS[0].id});
    expect(mock.createdMaps).toHaveLength(1);
    expect(mock.mapUpdate).toHaveBeenCalledWith({
      location: {
        center: [
          CITY_LOCATIONS.Amsterdam.location.longitude,
          CITY_LOCATIONS.Amsterdam.location.latitude,
        ],
        zoom: CITY_LOCATIONS.Amsterdam.location.zoom,
      },
    });
  });

  it('destroys map on unmount and ignores pending init if unmounted before script loads', async () => {
    const mock = createMockYmaps3();
    const containerRef = {current: container};

    const pendingHook = renderHook(() =>
      useYandexMap(containerRef, CITY_LOCATIONS.Paris, MOCK_OFFER_PREVIEWS, null, 'test-key'),
    );

    pendingHook.unmount();

    window.ymaps3 = mock.api;
    const script = document.head.querySelector('script');
    act(() => {
      script?.dispatchEvent(new Event('load'));
    });

    await Promise.resolve();
    await Promise.resolve();
    expect(mock.createdMaps).toHaveLength(0);

    const readyHook = renderHook(() =>
      useYandexMap(containerRef, CITY_LOCATIONS.Paris, MOCK_OFFER_PREVIEWS, null, 'test-key'),
    );

    await waitFor(() => {
      expect(readyHook.result.current.status).toBe('ready');
    });
    expect(mock.createdMaps).toHaveLength(1);

    readyHook.unmount();
    expect(mock.mapDestroy).toHaveBeenCalledTimes(1);
  });

  it('recreates map markers when restored from React Activity hidden mode', async () => {
    const mock = createMockYmaps3();
    window.ymaps3 = mock.api;
    const containerRef = {current: container};

    function MapProbe() {
      useYandexMap(containerRef, CITY_LOCATIONS.Paris, MOCK_OFFER_PREVIEWS, null, 'test-key');
      return null;
    }

    const {rerender} = render(
      createElement(Activity, {mode: 'visible', children: createElement(MapProbe)}),
    );

    await waitFor(() => {
      expect(mock.createdMaps).toHaveLength(1);
      expect(mock.mapAddChild).toHaveBeenCalledTimes(MOCK_OFFER_PREVIEWS.length);
    });

    rerender(createElement(Activity, {mode: 'hidden', children: createElement(MapProbe)}));
    expect(mock.mapDestroy).toHaveBeenCalledTimes(1);

    rerender(createElement(Activity, {mode: 'visible', children: createElement(MapProbe)}));

    await waitFor(() => {
      expect(mock.createdMaps).toHaveLength(2);
      expect(mock.mapAddChild).toHaveBeenCalledTimes(MOCK_OFFER_PREVIEWS.length * 2);
    });
  });
});
