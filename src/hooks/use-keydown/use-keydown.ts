import {useEffect} from 'react';

export function useKeydown(
  key: string | readonly string[],
  handler: (event: KeyboardEvent) => void,
  isActive: boolean,
): void {
  useEffect(() => {
    if (!isActive) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const isMatched =
        typeof key === 'string' ? event.key === key : key.includes(event.key);

      if (isMatched) {
        handler(event);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [key, handler, isActive]);
}
