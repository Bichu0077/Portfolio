import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { THEMES, getSystemTheme, readStoredTheme, subscribeToSystemTheme, writeStoredTheme } from './theme';

export const ThemeContext = createContext(null);

const REVEAL_DURATION = 400;

// Expands ::view-transition-new(root) as a circle from the origin point.
function animateReveal({ x, y }) {
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  document.documentElement.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
    { duration: REVEAL_DURATION, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
  );
}

export function ThemeProvider({ children }) {
  const reducedMotion = useReducedMotion();
  // null until the visitor picks a theme; until then the OS preference applies.
  const [storedTheme, setStoredTheme] = useState(readStoredTheme);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);
  const theme = storedTheme ?? systemTheme;

  // startViewTransition runs its update on a later frame, so `theme` lags behind
  // while a switch is pending. Track the latest request so rapid clicks advance.
  const requestedRef = useRef(null);
  // Theme requests are ignored while a view transition is running.
  const transitioningRef = useRef(false);

  useEffect(() => subscribeToSystemTheme(setSystemTheme), []);

  const applyTheme = useCallback((next) => {
    document.documentElement.setAttribute('data-theme', next);
    writeStoredTheme(next);
    // Commit synchronously so the view transition snapshots the new UI.
    flushSync(() => setStoredTheme(next));
    if (requestedRef.current === next) requestedRef.current = null;
  }, []);

  const setTheme = useCallback((next, origin) => {
    if (transitioningRef.current) return;
    if (!THEMES.includes(next) || next === (requestedRef.current ?? theme)) return;
    requestedRef.current = next;

    if (!document.startViewTransition || reducedMotion || !origin) {
      applyTheme(next);
      return;
    }

    transitioningRef.current = true;
    const transition = document.startViewTransition(() => applyTheme(next));
    transition.ready.then(() => animateReveal(origin)).catch(() => {});
    transition.finished.finally(() => {
      transitioningRef.current = false;
    });
  }, [applyTheme, reducedMotion, theme]);

  const cycleTheme = useCallback((origin) => {
    const current = requestedRef.current ?? theme;
    setTheme(THEMES[(THEMES.indexOf(current) + 1) % THEMES.length], origin);
  }, [setTheme, theme]);

  const value = useMemo(() => ({ theme, themes: THEMES, setTheme, cycleTheme }), [theme, setTheme, cycleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
