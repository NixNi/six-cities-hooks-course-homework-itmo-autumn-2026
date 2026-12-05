import {useCallback, useEffect, useRef, useState} from 'react';

type StateUpdater<T> = T | ((prev: T) => T);

function isUpdaterFunction<T>(value: StateUpdater<T>): value is (prev: T) => T {
  return typeof value === 'function';
}

function parseStoredValue<T>(
  raw: string | null,
  initialValue: T,
  validate: (value: unknown) => value is T,
): T {
  if (raw === null) {
    return initialValue;
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    return validate(parsed) ? parsed : initialValue;
  } catch {
    return initialValue;
  }
}

function readStorageValue<T>(
  key: string,
  initialValue: T,
  validate: (value: unknown) => value is T,
): T {
  try {
    return parseStoredValue(window.localStorage.getItem(key), initialValue, validate);
  } catch {
    return initialValue;
  }
}

export function usePersistentState<T>(
  key: string,
  initialValue: T,
  validate: (value: unknown) => value is T,
): readonly [T, (nextValue: StateUpdater<T>) => void, () => void] {
  const initialValueRef = useRef(initialValue);
  const validateRef = useRef(validate);

  useEffect(() => {
    initialValueRef.current = initialValue;
    validateRef.current = validate;
  }, [initialValue, validate]);

  const [storedValue, setStoredValue] = useState<T>(() =>
    readStorageValue(key, initialValue, validate),
  );

  const setValue = useCallback(
    (nextValue: StateUpdater<T>) => {
      setStoredValue((prevValue) => {
        const resolved = isUpdaterFunction(nextValue) ? nextValue(prevValue) : nextValue;

        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // Ignore storage quota and privacy mode errors
        }

        return resolved;
      });
    },
    [key],
  );

  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage access errors
    }
    setStoredValue(initialValueRef.current);
  }, [key]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== key) {
        return;
      }

      if (event.newValue === null) {
        setStoredValue(initialValueRef.current);
        return;
      }

      setStoredValue(
        parseStoredValue(event.newValue, initialValueRef.current, validateRef.current),
      );
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, [key]);

  return [storedValue, setValue, removeValue] as const;
}
