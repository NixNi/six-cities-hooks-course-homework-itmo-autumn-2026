import '@testing-library/jest-dom/vitest';

function createDefaultMediaQueryList(query: string): MediaQueryList {
  const target = new EventTarget();

  return Object.assign(target, {
    matches: false,
    media: query,
    onchange: null,
  }) as unknown as MediaQueryList;
}

if (typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string): MediaQueryList => createDefaultMediaQueryList(query),
  });
}
