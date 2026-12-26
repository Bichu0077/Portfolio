import { useEffect, useState } from 'react';

const matches = (query) => Boolean(window.matchMedia?.(query).matches);

export function useMediaQuery(query) {
  const [matched, setMatched] = useState(() => matches(query));

  useEffect(() => {
    const list = window.matchMedia?.(query);
    if (!list) return undefined;
    const onChange = () => setMatched(list.matches);
    onChange();
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);

  return matched;
}
