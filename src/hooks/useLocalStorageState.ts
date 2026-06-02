import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

export function useLocalStorageState<T>(
  key: string,
  createInitialValue: () => T,
  serialize: (value: T) => string,
  deserialize: (value: string) => T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key);

    if (!stored) {
      return createInitialValue();
    }

    try {
      return deserialize(stored);
    } catch {
      return createInitialValue();
    }
  });

  useEffect(() => {
    localStorage.setItem(key, serialize(value));
  }, [key, serialize, value]);

  return [value, setValue];
}
