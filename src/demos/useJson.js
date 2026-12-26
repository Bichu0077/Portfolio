import { useEffect, useState } from 'react';

/**
 * Fetches a JSON file from public/ for a data-driven demo.
 * status: 'loading' | 'ready' | 'error'. A missing file is an error, not a
 * crash: the SPA fallback (Netlify, dev server) answers it with index.html, so
 * anything that isn't JSON counts as missing. A null url stays 'loading'.
 */
export function useJson(url) {
  const [state, setState] = useState({ url: null, status: 'loading', data: null });

  useEffect(() => {
    if (!url) return undefined;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => setState({ url, status: 'ready', data }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ url, status: 'error', data: null });
      });
    return () => controller.abort();
  }, [url]);

  // Never hand back the previous url's data while the new one is loading.
  return state.url === url ? state : { url, status: 'loading', data: null };
}
