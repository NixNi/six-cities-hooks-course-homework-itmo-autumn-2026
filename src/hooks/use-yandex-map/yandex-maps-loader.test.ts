import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import type {YandexMapsApi} from '../../vite-env';
import {loadYandexMaps, resetYandexMapsLoader} from './yandex-maps-loader';

describe('Helper: yandexMapsLoader', () => {
  beforeEach(() => {
    resetYandexMapsLoader();
    delete window.ymaps3;
    document.head.innerHTML = '';
  });

  afterEach(() => {
    delete window.ymaps3;
    resetYandexMapsLoader();
  });

  it('rejects immediately when API key is empty', async () => {
    await expect(loadYandexMaps('   ')).rejects.toThrow('API key is not configured');
    expect(document.head.querySelectorAll('script')).toHaveLength(0);
  });

  it('rejects when script loads without setting window.ymaps3', async () => {
    const promise = loadYandexMaps('test-key');
    const script = document.head.querySelector('script');
    expect(script).not.toBeNull();

    script?.dispatchEvent(new Event('load'));
    await expect(promise).rejects.toThrow('failed to initialize');
  });

  it('rejects when ymaps3.ready rejects', async () => {
    const promise = loadYandexMaps('test-key');
    const script = document.head.querySelector('script');

    window.ymaps3 = {
      ready: Promise.reject(new Error('Ready failed')),
    } as unknown as YandexMapsApi;

    script?.dispatchEvent(new Event('load'));
    await expect(promise).rejects.toThrow('Ready failed');
  });
});
