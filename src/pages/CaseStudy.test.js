import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../app/ThemeProvider';
import { routes } from '../app/routes';
import { ProjectLinks } from './CaseStudy';
import { SITE_META } from '../app/siteMeta';
import { projects } from '../data/projects';
import { hasDemo } from '../demos/registry';

// Pages are lazy; load them up front (see App.test.js).
beforeAll(() => Promise.all([import('./Home'), import('./CaseStudy'), import('./NotFound')]));

function renderAt(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
  return router;
}

test('an unknown slug renders the 404', async () => {
  renderAt('/work/does-not-exist');
  expect(await screen.findByRole('heading', { level: 1, name: /no detections found/i })).toBeInTheDocument();
  expect(document.title).toBe('Not found — Bichu Devnarayan');
});

test('the next-project link loops from the last project back to the first', async () => {
  renderAt('/work/astrobot');
  await screen.findByRole('heading', { level: 1, name: /astrobot/i });
  const next = within(screen.getByRole('navigation', { name: /next project/i })).getByRole('link');
  expect(next).toHaveAttribute('href', '/work/turftrack');
  expect(next).toHaveTextContent('TurfTrack');
});

test('document title and description follow the route and come back on return', async () => {
  const router = renderAt('/work/turftrack');
  await screen.findByRole('heading', { level: 1, name: 'TurfTrack' });
  expect(document.title).toBe('TurfTrack — Bichu Devnarayan');
  expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
    'content',
    expect.stringMatching(/prevents double-booking/),
  );

  await act(() => router.navigate('/'));
  await screen.findByRole('heading', { level: 1, name: /bichu devnarayan/i });
  expect(document.title).toBe(SITE_META.title);
});

test('overview renders the project links from data', async () => {
  renderAt('/work/turftrack');
  const overview = await screen.findByRole('region', { name: 'Overview' });
  expect(within(overview).getByRole('link', { name: /frontend repo/i }))
    .toHaveAttribute('href', 'https://github.com/Bichu0077/Turf-Track_fe');
  // TurfTrack's `github` link is null.
  expect(within(overview).queryByText(/^github/i)).not.toBeInTheDocument();
  // Count-up cards expose the final value to assistive tech (jsdom has no IntersectionObserver).
  expect(within(screen.getByRole('region', { name: 'Results' })).getByText('99%+', { selector: '.visually-hidden' }))
    .toBeInTheDocument();
});

test('project links: null hidden, TODO placeholders visible but not linked', () => {
  render(<ProjectLinks links={{ live: 'TODO(bichu)', github: null, frontend: 'https://example.com/fe', backend: null, paper: null }} />);
  expect(screen.getByRole('link', { name: /frontend repo/i })).toHaveAttribute('href', 'https://example.com/fe');
  expect(screen.getByText('Live site · TODO(bichu)').tagName).toBe('SPAN');
  expect(screen.queryByText(/github|backend|paper/i)).not.toBeInTheDocument();
  expect(screen.getAllByRole('link')).toHaveLength(1);
});

test('a project with a built demo mounts it; others show the coming-soon placeholder', async () => {
  renderAt('/work/turftrack');
  expect(await screen.findByRole('heading', { level: 3, name: 'Slot race' })).toBeInTheDocument();
  expect(screen.getByText('interactive explainer — simulated')).toBeInTheDocument();
});

test('every project’s demo key is registered; unknown keys fall back to the placeholder', () => {
  projects.forEach((project) => expect(hasDemo(project.demo)).toBe(true));
  expect(hasDemo('NoSuchDemo')).toBe(false);
  expect(hasDemo(null)).toBe(false);
});

test('focus moves to the case-study h1 on arrival and back to the card on return', async () => {
  const router = renderAt('/');
  const cardLink = await screen.findByRole('link', { name: 'TurfTrack' });
  fireEvent.click(cardLink);

  const heading = await screen.findByRole('heading', { level: 1, name: 'TurfTrack' });
  await waitFor(() => expect(heading).toHaveFocus());

  await act(() => router.navigate(-1));
  await waitFor(() => expect(screen.getByRole('link', { name: 'TurfTrack' })).toHaveFocus());
});

test('a demo that is waiting for assets, and every TODO, stays off the page', async () => {
  const pending = projects.filter((project) => project.demoPending);
  expect(pending.length).toBeGreaterThan(0);
  renderAt(`/work/${pending[0].slug}`);
  const heading = await screen.findByRole('heading', { level: 1, name: pending[0].title });
  expect(heading.closest('[data-heat]')).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /cider rises/i })).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'See it work' })).not.toBeInTheDocument();
  expect(document.body).not.toHaveTextContent('TODO');
});

test('IAMA-Net shows static baseline → variant pairs and the CI note, not count-ups', async () => {
  renderAt('/work/iama-net');
  const results = await screen.findByRole('region', { name: 'Results' });
  expect(within(results).getByText('0.787')).toBeInTheDocument();
  expect(within(results).getByText('0.812')).toBeInTheDocument();
  expect(within(results).getByText('mAP@50 · GC10-DET · baseline → variant')).toBeInTheDocument();
  expect(within(results).getByText(/These are point estimates/)).toBeInTheDocument();
  // No count-up card: MetricCard would repeat the final value in a visually hidden span.
  expect(within(results).queryByText('0.812', { selector: '.visually-hidden' })).not.toBeInTheDocument();
});
