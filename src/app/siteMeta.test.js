import fs from 'fs';
import path from 'path';
import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { SITE_META, SITE_URL } from './siteMeta';
import { ThemeProvider } from './ThemeProvider';
import { routes } from './routes';

const PUBLIC = path.join(__dirname, '../../public');
const html = fs.readFileSync(path.join(PUBLIC, 'index.html'), 'utf8');
const doc = new DOMParser().parseFromString(html, 'text/html');
const meta = (attr, key) => doc.head.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content');
const publicPath = (href) => path.join(PUBLIC, href.replace('%PUBLIC_URL%', ''));

beforeAll(() => import('../pages/CaseStudy'));

test('index.html matches SITE_META and carries Open Graph + Twitter tags', () => {
  expect(doc.title).toBe(SITE_META.title);
  expect(meta('name', 'description')).toBe(SITE_META.description);
  expect(meta('property', 'og:title')).toBe(SITE_META.title);
  expect(meta('property', 'og:description')).toBe(SITE_META.description);
  expect(meta('name', 'twitter:title')).toBe(SITE_META.title);
  expect(meta('name', 'twitter:card')).toBe('summary_large_image');
  expect(meta('property', 'og:url')).toBe(`${SITE_URL}/`);
  expect(meta('property', 'og:image')).toBe(`${SITE_URL}/og-image.png`);
  expect(doc.head.querySelector('link[rel="canonical"]').getAttribute('href')).toBe(`${SITE_URL}/`);
});

test('every icon index.html and the manifest reference exists', () => {
  doc.head.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]').forEach((link) => {
    expect({ href: link.getAttribute('href'), exists: fs.existsSync(publicPath(link.getAttribute('href'))) })
      .toEqual({ href: link.getAttribute('href'), exists: true });
  });
  const manifest = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'manifest.json'), 'utf8'));
  expect(manifest.name).toBe(SITE_META.title);
  manifest.icons.forEach((icon) => expect(fs.existsSync(path.join(PUBLIC, icon.src))).toBe(true));
});

test('case-study routes update the social tags and canonical URL', async () => {
  const router = createMemoryRouter(routes, { initialEntries: ['/work/codelens'] });
  render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
  await screen.findByRole('heading', { level: 1, name: 'CodeLens' }, { timeout: 5000 });
  const live = (attr, key) => document.head.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content');
  expect(live('property', 'og:title')).toBe('CodeLens — Bichu Devnarayan');
  expect(live('name', 'twitter:title')).toBe('CodeLens — Bichu Devnarayan');
  expect(live('property', 'og:description')).toMatch(/LeetCode-style platform/);
  // jsdom's location stays at "/" under a memory router; the URL is built from it.
  expect(document.head.querySelector('link[rel="canonical"]').getAttribute('href')).toBe(`${SITE_URL}${window.location.pathname}`);
});
