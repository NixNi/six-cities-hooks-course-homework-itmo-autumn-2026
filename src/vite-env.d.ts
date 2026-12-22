/// <reference types="vite/client" />
import type {LngLat} from '@yandex/ymaps3-types';

export interface YandexMapEntity {
  update?: (props: Record<string, unknown>) => void;
}

export interface YandexMapInstance {
  update: (props: {location: {center: LngLat; zoom: number}}) => void;
  addChild: (child: YandexMapEntity) => void;
  removeChild: (child: YandexMapEntity) => void;
  destroy: () => void;
}

export interface YandexMapsApi {
  ready: Promise<void>;
  YMap: new (
    container: HTMLElement,
    props: {location: {center: LngLat; zoom: number}},
    children?: YandexMapEntity[],
  ) => YandexMapInstance;
  YMapDefaultSchemeLayer: new (props?: Record<string, never>) => YandexMapEntity;
  YMapDefaultFeaturesLayer: new (props?: Record<string, never>) => YandexMapEntity;
  YMapMarker: new (
    props: {coordinates: LngLat},
    element: HTMLElement,
  ) => YandexMapEntity;
}

declare global {
  interface ImportMetaEnv {
    readonly VITE_API_URL?: string;
    readonly VITE_API_JITTER?: string;
    readonly VITE_YANDEX_MAPS_API_KEY?: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }

  interface Window {
    ymaps3?: YandexMapsApi;
  }
}
