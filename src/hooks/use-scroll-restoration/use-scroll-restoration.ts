import {useEffect, useLayoutEffect} from 'react';

const scrollPositions = new Map<string, number>();

export function clearScrollPositions(): void {
  scrollPositions.clear();
}

export function useScrollRestoration(
  key: string,
  isReady = true,
  isActive = true,
): void {
  useEffect(() => {
    if (!isActive) {
      return undefined;
    }

    const handleScroll = () => {
      scrollPositions.set(key, window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, {passive: true});

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [key, isActive]);

  useLayoutEffect(() => {
    if (!isActive || !isReady) {
      return;
    }

    const savedY = scrollPositions.get(key);
    if (savedY !== undefined) {
      window.scrollTo(0, savedY);
    }
  }, [key, isReady, isActive]);
}
