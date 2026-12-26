import { useCallback, useState } from 'react';

function read(key, fallback, isValid) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    return isValid(value) ? value : fallback;
  } catch (error) {
    return fallback;
  }
}

/**
 * useState backed by localStorage (JSON). Unreadable or invalid stored values
 * fall back to `fallback`; storage failures never throw.
 */
export function useLocalStorage(key, fallback, isValid = () => true) {
  const [value, setValue] = useState(() => read(key, fallback, isValid));

  const update = useCallback((next) => {
    setValue(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch (error) {
      // Storage can be unavailable in privacy-restricted browsers.
    }
  }, [key]);

  return [value, update];
}
