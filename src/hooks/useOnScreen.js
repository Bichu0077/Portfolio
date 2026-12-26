import { useEffect, useState } from 'react';

const hasObserver = () => typeof IntersectionObserver !== 'undefined';

/**
 * Live visibility: true while any part of the element is on screen (unlike
 * useInView, which latches). Starts false until the observer reports, so
 * nothing animates on the strength of a guess. Without IntersectionObserver
 * (old browsers, jsdom) it assumes visible.
 */
export function useOnScreen(ref) {
  const [onScreen, setOnScreen] = useState(() => !hasObserver());

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasObserver()) return undefined;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return onScreen;
}
