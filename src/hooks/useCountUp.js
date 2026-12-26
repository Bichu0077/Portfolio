import { useEffect, useState } from 'react';

const easeOutCubic = (t) => 1 - (1 - t) ** 3;

/**
 * Counts from 0 to `target` once `start` is true. With `instant` (reduced
 * motion) it returns the target immediately.
 */
export function useCountUp(target, { start, instant = false, duration = 1200 }) {
  const [value, setValue] = useState(instant ? target : 0);

  useEffect(() => {
    if (instant) {
      setValue(target);
      return undefined;
    }
    if (!start) return undefined;

    let raf = 0;
    const begin = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - begin) / duration);
      setValue(target * easeOutCubic(t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, instant, duration]);

  return value;
}
