import { useEffect, useState } from 'react';

/** True once the element has been at least `threshold` visible; never goes back to false. */
export function useInView(ref, { threshold = 0.4 } = {}) {
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (inView || !el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setInView(true);
      observer.disconnect();
    }, { threshold });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, inView, threshold]);

  return inView;
}
