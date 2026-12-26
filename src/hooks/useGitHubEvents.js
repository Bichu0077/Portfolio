import { useEffect, useState } from 'react';

export const CACHE_TTL_MS = 60 * 60 * 1000;
export const MAX_EVENTS = 5;
const API = 'https://api.github.com/users';
export const cacheKey = (user) => `github:${user}`;

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** One public event as a short phrase: "pushed 2 commits to", "starred", … */
export function describeEvent(event) {
  const { type, payload = {} } = event;
  switch (type) {
    case 'PushEvent': {
      const n = payload.size ?? payload.commits?.length;
      return n ? `pushed ${plural(n, 'commit')} to` : 'pushed to';
    }
    case 'CreateEvent':
      if (payload.ref_type === 'repository' || !payload.ref_type) return 'created';
      return `created ${payload.ref_type}${payload.ref ? ` ${payload.ref}` : ''} in`;
    case 'DeleteEvent':
      return `deleted ${payload.ref_type ?? 'a ref'} in`;
    case 'WatchEvent':
      return 'starred';
    case 'ForkEvent':
      return 'forked';
    case 'PublicEvent':
      return 'open-sourced';
    case 'PullRequestEvent':
      return `${payload.action ?? 'updated'} a pull request in`;
    case 'PullRequestReviewEvent':
      return 'reviewed a pull request in';
    case 'IssuesEvent':
      return `${payload.action ?? 'updated'} an issue in`;
    case 'IssueCommentEvent':
      return 'commented on an issue in';
    case 'ReleaseEvent':
      return 'published a release of';
    default:
      return `${type.replace(/Event$/, '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()} in`;
  }
}

export function timeAgo(iso, now = Date.now()) {
  const seconds = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  const units = [[60 * 60 * 24 * 30, 'mo'], [60 * 60 * 24, 'd'], [60 * 60, 'h'], [60, 'm']];
  const unit = units.find(([size]) => seconds >= size);
  return unit ? `${Math.floor(seconds / unit[0])}${unit[1]} ago` : 'just now';
}

export async function loadGitHub(user, { signal } = {}) {
  const get = async (url) => {
    const response = await fetch(url, { signal, headers: { Accept: 'application/vnd.github+json' } });
    // 403/429 is the unauthenticated rate limit (60 requests/hour per IP).
    if (!response.ok) throw new Error(`GitHub ${response.status}`);
    return response.json();
  };
  const [account, events] = await Promise.all([
    get(`${API}/${user}`),
    get(`${API}/${user}/events/public?per_page=20`),
  ]);
  return {
    repos: account.public_repos,
    // The feed isn't strictly chronological; newest first.
    events: [...events].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, MAX_EVENTS).map((event) => ({
      id: event.id,
      text: describeEvent(event),
      repo: event.repo?.name,
      at: event.created_at,
    })),
  };
}

function readCache(user) {
  try {
    const cached = JSON.parse(window.sessionStorage.getItem(cacheKey(user)));
    return cached && Date.now() - cached.at < CACHE_TTL_MS ? cached.data : null;
  } catch (error) {
    return null;
  }
}

function writeCache(user, data) {
  try {
    window.sessionStorage.setItem(cacheKey(user), JSON.stringify({ at: Date.now(), data }));
  } catch (error) {
    // Without storage it simply fetches again next time.
  }
}

/**
 * Public repo count and the last few public events for a GitHub user, cached
 * in sessionStorage for an hour. Fetches only once `enabled` (e.g. scrolled
 * into view) and never blocks rendering: status is 'idle' | 'loading' | 'ready' | 'error'.
 */
export function useGitHubEvents(user, { enabled = true } = {}) {
  const [state, setState] = useState(() => {
    const data = readCache(user);
    return data ? { status: 'ready', data } : { status: 'idle', data: null };
  });

  const settled = state.status === 'ready' || state.status === 'error';
  useEffect(() => {
    if (!enabled || settled) return undefined;
    const controller = new AbortController();
    setState({ status: 'loading', data: null });
    loadGitHub(user, { signal: controller.signal })
      .then((data) => {
        writeCache(user, data);
        setState({ status: 'ready', data });
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', data: null });
      });
    return () => controller.abort();
  }, [user, enabled, settled]);

  return state;
}
