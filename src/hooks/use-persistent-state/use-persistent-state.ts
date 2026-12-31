import {useCallback, useEffect, useRef, useState} from 'react';

type StateUpdater<T> = T | ((prev: T) => T);

interface StoredEntry<T> {
  key: string;
  value: T;
}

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

  const [storedEntry, setStoredEntry] = useState<StoredEntry<T>>(() => ({
    key,
    value: readStorageValue(key, initialValue, validate),
  }));

  const currentValue =
    storedEntry.key === key
      ? storedEntry.value
      : readStorageValue(key, initialValue, validate);

  const setValue = useCallback(
    (nextValue: StateUpdater<T>) => {
      setStoredEntry((prevEntry) => {
        const baseValue =
          prevEntry.key === key
            ? prevEntry.value
            : readStorageValue(key, initialValueRef.current, validateRef.current);
        const resolved = isUpdaterFunction(nextValue) ? nextValue(baseValue) : nextValue;

        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // Ignore storage quota and privacy mode errors
        }

        return {key, value: resolved};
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
    setStoredEntry({key, value: initialValueRef.current});
  }, [key]);

  useEffect(() => {
    const syncFromStorage = () => {
      let raw: string | null = null;
      try {
        raw = window.localStorage.getItem(key);
      } catch {
        return;
      }

      setStoredEntry((prevEntry) => {
        const nextValue = parseStoredValue(raw, initialValueRef.current, validateRef.current);
        if (
          prevEntry.key === key &&
          JSON.stringify(prevEntry.value) === JSON.stringify(nextValue)
        ) {
          return prevEntry;
        }

        return {key, value: nextValue};
      });
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== key) {
        return;
      }

      if (event.newValue === null) {
        setStoredEntry({key, value: initialValueRef.current});
        return;
      }

      setStoredEntry({
        key,
        value: parseStoredValue(
          event.newValue,
          initialValueRef.current,
          validateRef.current,
        ),
      });
    };

    window.addEventListener('storage', handleStorage);
    syncFromStorage();

    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, [key]);

  return [currentValue, setValue, removeValue];
}
