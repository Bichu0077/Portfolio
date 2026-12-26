import { render, screen, within } from '@testing-library/react';
import About, { toTile } from './About';
import { CACHE_TTL_MS, cacheKey, describeEvent, timeAgo } from '../../hooks/useGitHubEvents';
import { GITHUB_USER } from './GitHubActivity';

const ACCOUNT = { public_repos: 17 };
const EVENTS = [
  { id: '1', type: 'PushEvent', repo: { name: 'Bichu0077/Astrobot' }, payload: { size: 2 }, created_at: new Date(Date.now() - 3 * 3600e3).toISOString() },
  { id: '2', type: 'WatchEvent', repo: { name: 'someone/lib' }, payload: {}, created_at: new Date(Date.now() - 2 * 86400e3).toISOString() },
];
const ok = (body) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });

afterEach(() => {
  delete global.fetch;
  window.sessionStorage.clear();
});

const widget = () => screen.getByRole('region', { name: /github activity/i });

test('renders education with the CGPA, recognition and grouped skills', () => {
  global.fetch = jest.fn(() => new Promise(() => {})); // never settles: render must not wait on it
  render(<About />);
  expect(screen.getByText('8.95')).toBeInTheDocument();
  expect(screen.getByText('Indian Institute of Information Technology Kottayam')).toBeInTheDocument();
  expect(screen.getByText('AIR 5331')).toBeInTheDocument();
  expect(screen.getByText('350+')).toBeInTheDocument();
  expect(screen.getByText('ML / CV')).toBeInTheDocument();
  // Rendered immediately, before GitHub answers.
  expect(within(widget()).getByText(/fetching activity/)).toBeInTheDocument();
});

test('achievement tiles lead with the number from the text', () => {
  expect(toTile({ title: 'GATE 2026', description: 'AIR 5331 in CS' })).toEqual({ title: 'GATE 2026', stat: 'AIR 5331', text: 'in CS' });
  expect(toTile({ title: 'X', description: 'PR & Social Media Lead' }).stat).toBeNull();
});

test('the GitHub widget shows repos and recent events, then caches them', async () => {
  global.fetch = jest.fn((url) => ok(url.includes('/events/') ? EVENTS : ACCOUNT));
  const { unmount } = render(<About />);
  expect(await within(widget()).findByText('17')).toBeInTheDocument();
  expect(within(widget()).getByText(/pushed 2 commits to/)).toBeInTheDocument();
  expect(within(widget()).getByRole('link', { name: 'Astrobot' })).toHaveAttribute('href', 'https://github.com/Bichu0077/Astrobot');
  expect(global.fetch).toHaveBeenCalledTimes(2);
  expect(JSON.parse(window.sessionStorage.getItem(cacheKey(GITHUB_USER))).data.repos).toBe(17);

  unmount();
  global.fetch.mockClear();
  render(<About />);
  expect(within(widget()).getByText('17')).toBeInTheDocument(); // straight from cache, synchronously
  expect(global.fetch).not.toHaveBeenCalled();
});

test('a stale cache is refetched', async () => {
  window.sessionStorage.setItem(cacheKey(GITHUB_USER), JSON.stringify({ at: Date.now() - CACHE_TTL_MS - 1, data: { repos: 1, events: [] } }));
  global.fetch = jest.fn((url) => ok(url.includes('/events/') ? EVENTS : ACCOUNT));
  render(<About />);
  expect(await within(widget()).findByText('17')).toBeInTheDocument();
});

test('the GitHub widget falls back gracefully on error or rate limit', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 403, json: () => Promise.resolve({}) }));
  render(<About />);
  expect(await within(widget()).findByText(/isn’t available right now/)).toBeInTheDocument();
  expect(within(widget()).getByRole('link', { name: `github.com/${GITHUB_USER}` })).toBeInTheDocument();
  expect(window.sessionStorage.getItem(cacheKey(GITHUB_USER))).toBeNull();
});

test('a network failure falls back too', async () => {
  global.fetch = jest.fn(() => Promise.reject(new TypeError('Failed to fetch')));
  render(<About />);
  expect(await within(widget()).findByText(/isn’t available right now/)).toBeInTheDocument();
});

test('event phrasing and relative times', () => {
  expect(describeEvent({ type: 'CreateEvent', payload: { ref_type: 'branch', ref: 'dev' } })).toBe('created branch dev in');
  expect(describeEvent({ type: 'CreateEvent', payload: { ref_type: 'repository' } })).toBe('created');
  expect(describeEvent({ type: 'PushEvent', payload: {} })).toBe('pushed to');
  expect(describeEvent({ type: 'MemberEvent', payload: {} })).toBe('member in');
  const now = Date.parse('2026-01-10T00:00:00Z');
  expect(timeAgo('2026-01-09T22:00:00Z', now)).toBe('2h ago');
  expect(timeAgo('2026-01-07T00:00:00Z', now)).toBe('3d ago');
  expect(timeAgo('2026-01-10T00:00:00Z', now)).toBe('just now');
});
