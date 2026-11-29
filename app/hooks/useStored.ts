import { useEffect, useState } from 'react';

/**
 * Persists a validated state value in browser localStorage with SSR-safe deferred hydration.
 * @param key Storage key identifier
 * @param initial Default fallback value
 * @param validate Type guard validating parsed JSON values
 * @returns Tuple of current state value and setter
 */
export function useStored<T>(key: string, initial: T, validate: (value: unknown) => value is T) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
        if (validate(stored)) setValue(stored);
      } catch {
        // Ignore storage errors in restricted browsing modes.
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [key, validate]);

  return [
    value,
    (next: T) => {
      setValue(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Ignore storage write failures when quota or privacy blocks persistence.
      }
    },
  ] as const;
}

/** Type guard checking that an unknown value is an array of strings. */
export const strings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === 'string');
