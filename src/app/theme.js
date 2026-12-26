// Keep STORAGE_KEY and THEMES in sync with the inline script in public/index.html.
export const STORAGE_KEY = 'theme';
export const THEMES = ['dark', 'light', 'signal'];

export function readStoredTheme() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return THEMES.includes(value) ? value : null;
  } catch (error) {
    return null;
  }
}

export function writeStoredTheme(theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch (error) {
    // Storage can be unavailable in privacy-restricted browsers.
  }
}

const LIGHT_QUERY = '(prefers-color-scheme: light)';

export function getSystemTheme() {
  return window.matchMedia?.(LIGHT_QUERY).matches ? 'light' : 'dark';
}

export function subscribeToSystemTheme(callback) {
  const query = window.matchMedia?.(LIGHT_QUERY);
  if (!query) return () => {};
  const onChange = () => callback(query.matches ? 'light' : 'dark');
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
