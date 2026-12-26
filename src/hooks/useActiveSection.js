import { useEffect, useState } from 'react';

/**
 * Returns the id of the section crossing the middle of the viewport.
 * `ids` must be a stable array (define it at module level). Pass
 * enabled=false on pages that don't have the sections: then nothing observes.
 *
 * Pages are lazy-loaded, so the sections can appear after this effect runs. A
 * MutationObserver waits for them and disconnects as soon as they're all
 * present. It must not keep running: on a body-wide subtree it would fire on
 * every DOM change in the app, e.g. every frame of a playing demo.
 */
export function useActiveSection(ids, enabled = true) {
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') {
      setActive(null);
      return undefined;
    }

    let intersection = null;
    let mutations = null;

    const tryConnect = () => {
      const elements = ids.map((id) => document.getElementById(id));
      if (elements.some((el) => !el)) return false;
      intersection = new IntersectionObserver(
        (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
        { rootMargin: '-45% 0px -55% 0px' },
      );
      elements.forEach((el) => intersection.observe(el));
      return true;
    };

    if (!tryConnect()) {
      mutations = new MutationObserver(() => {
        if (!tryConnect()) return;
        mutations.disconnect();
        mutations = null;
      });
      mutations.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      mutations?.disconnect();
      intersection?.disconnect();
      setActive(null);
    };
  }, [ids, enabled]);

  return active;
}
