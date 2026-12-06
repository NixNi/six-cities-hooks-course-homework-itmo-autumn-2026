import type {YandexMapsApi} from '../../vite-env';

let scriptLoadPromise: Promise<YandexMapsApi> | null = null;

function createYandexMapsScript(apiKey: string): HTMLScriptElement {
  const script = document.createElement('script');
  script.src = `https://api-maps.yandex.ru/v3/?apikey=${encodeURIComponent(apiKey)}&lang=en_US`;
  script.async = true;

  return script;
}

export function loadYandexMaps(apiKey: string): Promise<YandexMapsApi> {
  const trimmedKey = apiKey.trim();

  if (window.ymaps3) {
    const existingApi = window.ymaps3;

    return existingApi.ready.then(() => existingApi);
  }

  if (trimmedKey.length === 0) {
    return Promise.reject(new Error('Yandex Maps API key is not configured.'));
  }

  if (scriptLoadPromise !== null) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise<YandexMapsApi>((resolve, reject) => {
    const script = createYandexMapsScript(trimmedKey);

    script.addEventListener('load', () => {
      const loadedApi = window.ymaps3;
      if (!loadedApi) {
        scriptLoadPromise = null;
        reject(new Error('Yandex Maps API failed to initialize.'));
        return;
      }

      loadedApi.ready
        .then(() => {
          resolve(loadedApi);
        })
        .catch((error: unknown) => {
          scriptLoadPromise = null;
          reject(
            error instanceof Error ? error : new Error('Yandex Maps API failed to initialize.'),
          );
        });
    });

    script.addEventListener('error', () => {
      scriptLoadPromise = null;
      reject(new Error('Failed to load Yandex Maps script.'));
    });

    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

export function resetYandexMapsLoader(): void {
  scriptLoadPromise = null;
}
