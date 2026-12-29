import { useState, useEffect, useCallback } from 'react';
import type { Dispatch, SetStateAction } from 'react';

type Validator<T> = (value: unknown) => value is T;

/**
 * Reusable custom hook for persisting typed state in browser LocalStorage.
 * Safely handles missing keys, malformed JSON, schema mismatches, and storage errors.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  validator?: Validator<T>
): readonly [T, Dispatch<SetStateAction<T>>] {
  const readValue = useCallback((): T => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const rawItem = window.localStorage.getItem(key);
      if (rawItem === null) {
        return initialValue;
      }

      const parsed: unknown = JSON.parse(rawItem);

      if (validator) {
        return validator(parsed) ? parsed : initialValue;
      }

      return parsed === null ? initialValue : (parsed as T);
    } catch {
      return initialValue;
    }
  }, [key, initialValue, validator]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota or private browsing errors to keep the app usable.
    }
  }, [key, storedValue]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handleStorageChange = (event: StorageEvent): void => {
      if (event.key !== key) {
        return;
      }

      if (event.newValue === null) {
        setStoredValue(initialValue);
        return;
      }

      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (validator) {
          setStoredValue(validator(parsed) ? parsed : initialValue);
        } else {
          setStoredValue(parsed === null ? initialValue : (parsed as T));
        }
      } catch {
        setStoredValue(initialValue);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key, initialValue, validator]);

  return [storedValue, setStoredValue] as const;
}
