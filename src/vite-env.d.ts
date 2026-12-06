/// <reference types="vite/client" />
import '@yandex/ymaps3-types';

declare global {
  interface Window {
    ymaps3?: typeof ymaps3;
  }
}
