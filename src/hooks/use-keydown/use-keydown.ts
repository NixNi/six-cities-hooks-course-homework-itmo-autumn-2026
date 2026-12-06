import {useEffect, useRef} from 'react';

export function useKeydown(
  key: string | readonly string[],
  handler: (event: KeyboardEvent) => void,
  isActive: boolean,
): void {
  const keyRef = useRef(key);
  const handlerRef = useRef(handler);

  useEffect(() => {
    keyRef.current = key;
    handlerRef.current = handler;
  }, [key, handler]);

  useEffect(() => {
    if (!isActive) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const targetKey = keyRef.current;
      const isMatched =
        typeof targetKey === 'string'
          ? event.key === targetKey
          : targetKey.includes(event.key);

      if (isMatched) {
        handlerRef.current(event);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isActive]);
}
