import {useCallback} from 'react';
import {useSearchParams} from 'react-router';

export interface UseUrlStateOptions<T> {
  replace?: boolean;
  serialize?: (value: T) => string;
}

export interface SetUrlStateOptions {
  replace?: boolean;
}

export function useUrlState<T>(
  name: string,
  defaultValue: T,
  parse: (raw: string | null) => T,
  options?: UseUrlStateOptions<T>,
): readonly [T, (nextValue: T, callOptions?: SetUrlStateOptions) => void] {
  const [searchParams, setSearchParams] = useSearchParams();
  const defaultReplace = options?.replace ?? false;
  const serialize = options?.serialize;
  const value = parse(searchParams.get(name));

  const setValue = useCallback(
    (nextValue: T, callOptions?: SetUrlStateOptions) => {
      const replace = callOptions?.replace ?? defaultReplace;

      setSearchParams(
        (prevParams) => {
          const nextParams = new URLSearchParams(prevParams);
          const serialized = serialize ? serialize(nextValue) : String(nextValue);

          if (nextValue === defaultValue || serialized.length === 0) {
            nextParams.delete(name);
          } else {
            nextParams.set(name, serialized);
          }

          return nextParams;
        },
        {replace},
      );
    },
    [name, defaultValue, defaultReplace, serialize, setSearchParams],
  );

  return [value, setValue];
}
