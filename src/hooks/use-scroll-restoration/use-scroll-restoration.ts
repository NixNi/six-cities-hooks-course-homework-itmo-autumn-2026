import {useEffect} from 'react';

const scrollPositions = new Map<string, number>();

export function clearScrollPositions(): void {
  scrollPositions.clear();
}

export function useScrollRestoration(
  key: string,
  _isReady = true,
  _isActive = true,
): void {
  useEffect(() => {
    const handleScroll = () => {
      scrollPositions.set(key, window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, {passive: true});

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [key]);

  useEffect(() => {
    const savedY = scrollPositions.get(key);
    if (savedY !== undefined) {
      window.scrollTo(0, savedY);
    }
  }, [key]);
}
