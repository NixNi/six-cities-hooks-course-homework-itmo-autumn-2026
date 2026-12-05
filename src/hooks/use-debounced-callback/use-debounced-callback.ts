import {useEffect, useMemo, useRef} from 'react';

export interface DebouncedCallback<TArgs extends unknown[]> {
  (...args: TArgs): void;
  cancel: () => void;
  flush: () => void;
}

export function useDebouncedCallback<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  delay: number,
): DebouncedCallback<TArgs> {
  const fnRef = useRef(fn);
  const timerIdRef = useRef<number | null>(null);
  const pendingArgsRef = useRef<TArgs | null>(null);

  useEffect(() => {
    fnRef.current = fn;
  }, [fn]);

  useEffect(
    () => () => {
      if (timerIdRef.current !== null) {
        window.clearTimeout(timerIdRef.current);
        timerIdRef.current = null;
      }
      pendingArgsRef.current = null;
    },
    [],
  );

  return useMemo(() => {
    const cancel = () => {
      if (timerIdRef.current !== null) {
        window.clearTimeout(timerIdRef.current);
        timerIdRef.current = null;
      }
      pendingArgsRef.current = null;
    };

    const flush = () => {
      if (timerIdRef.current === null || pendingArgsRef.current === null) {
        return;
      }
      const args = pendingArgsRef.current;
      cancel();
      fnRef.current(...args);
    };

    const debounced: DebouncedCallback<TArgs> = (...args: TArgs) => {
      cancel();
      pendingArgsRef.current = args;
      timerIdRef.current = window.setTimeout(() => {
        timerIdRef.current = null;
        const currentArgs = pendingArgsRef.current;
        pendingArgsRef.current = null;
        if (currentArgs !== null) {
          fnRef.current(...currentArgs);
        }
      }, delay);
    };

    debounced.cancel = cancel;
    debounced.flush = flush;

    return debounced;
  }, [delay]);
}
