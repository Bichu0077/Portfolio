import { useEffect, useRef } from 'react';

/**
 * Calls `handler(event)` on keydown anywhere when `matches(event)` is true.
 * The handler can change every render without re-subscribing.
 */
export function useHotkey(matches, handler) {
  const latest = useRef({ matches, handler });
  latest.current = { matches, handler };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (latest.current.matches(event)) latest.current.handler(event);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);
}

/** Ctrl+K on Windows/Linux, Cmd+K on macOS. */
export const isPaletteHotkey = (event) => (event.ctrlKey || event.metaKey)
  && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k';
