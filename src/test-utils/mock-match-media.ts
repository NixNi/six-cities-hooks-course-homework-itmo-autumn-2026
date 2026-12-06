import {vi} from 'vitest';

export interface MockMatchMediaController {
  setMatches: (query: string, matches: boolean) => void;
  getListenerCount: (query: string) => number;
  removeSpy: ReturnType<typeof vi.fn>;
  restore: () => void;
}

export function setupMatchMediaMock(
  initialMatches: Record<string, boolean> = {},
): MockMatchMediaController {
  const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');
  const matchesByQuery = new Map<string, boolean>(Object.entries(initialMatches));
  const listenersByQuery = new Map<string, Set<() => void>>();
  const removeSpy = vi.fn();

  const getListeners = (query: string): Set<() => void> => {
    const existing = listenersByQuery.get(query);
    if (existing) {
      return existing;
    }
    const created = new Set<() => void>();
    listenersByQuery.set(query, created);

    return created;
  };

  const matchMediaMock = (query: string): MediaQueryList => {
    const target = new EventTarget();
    const listeners = getListeners(query);

    return Object.assign(target, {
      get matches() {
        return matchesByQuery.get(query) ?? false;
      },
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: EventListenerOrEventListenerObject | null) => {
        if (typeof listener === 'function') {
          listeners.add(listener as () => void);
        }
      },
      removeEventListener: (
        _type: string,
        listener: EventListenerOrEventListenerObject | null,
      ) => {
        removeSpy(query);
        if (typeof listener === 'function') {
          listeners.delete(listener as () => void);
        }
      },
    }) as unknown as MediaQueryList;
  };

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: matchMediaMock,
  });

  return {
    setMatches: (query: string, matches: boolean) => {
      matchesByQuery.set(query, matches);
      for (const listener of getListeners(query)) {
        listener();
      }
    },
    getListenerCount: (query: string) => getListeners(query).size,
    removeSpy,
    restore: () => {
      if (originalDescriptor) {
        Object.defineProperty(window, 'matchMedia', originalDescriptor);
      }
    },
  };
}
