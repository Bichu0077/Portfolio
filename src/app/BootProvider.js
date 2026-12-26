import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { REDUCED_MOTION_QUERY } from '../hooks/useReducedMotion';

// Boot sequence (spec 7.1): "loading weights…" → "model ready ✓" → done, within
// 900 ms, once per session. It never covers content; `booted` only gates the
// hero's detection boxes.
export const BOOT_TIMING = { ready: 600, done: 900 };
const SESSION_KEY = 'booted';

export const BootContext = createContext({ phase: 'done', booted: true });

function shouldSkipBoot() {
  if (window.matchMedia?.(REDUCED_MOTION_QUERY).matches) return true;
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch (error) {
    return false;
  }
}

function markBooted() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch (error) {
    // Without storage the loader just shows again next load.
  }
}

export function BootProvider({ children }) {
  // 'loading' | 'ready' | 'done'
  const [phase, setPhase] = useState(() => (shouldSkipBoot() ? 'done' : 'loading'));
  const finish = useCallback(() => setPhase('done'), []);
  // Timers start once per boot; the loading → ready change must not restart them.
  const running = phase !== 'done';

  useEffect(() => {
    if (!running) return undefined;
    markBooted();

    const readyTimer = window.setTimeout(() => setPhase('ready'), BOOT_TIMING.ready);
    const doneTimer = window.setTimeout(finish, BOOT_TIMING.done);
    // Any click or keypress skips straight to the hero.
    window.addEventListener('pointerdown', finish);
    window.addEventListener('keydown', finish);

    return () => {
      window.clearTimeout(readyTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('pointerdown', finish);
      window.removeEventListener('keydown', finish);
    };
  }, [running, finish]);

  const value = useMemo(() => ({ phase, booted: phase === 'done' }), [phase]);

  return <BootContext.Provider value={value}>{children}</BootContext.Provider>;
}
