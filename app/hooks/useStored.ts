import { useEffect, useState } from 'react';

export function useStored<T>(key: string, initial: T, validate: (value: unknown) => value is T) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
        if (validate(stored)) setValue(stored);
      } catch {}
    }, 0);
    return () => clearTimeout(timer);
  }, [key, validate]);

  return [
    value,
    (next: T) => {
      setValue(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
    },
  ] as const;
}

export const strings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === 'string');
