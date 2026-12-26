import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { ThemeProvider } from './ThemeProvider';
import { routes } from './routes';

const renderAt = (path) => render(
  <ThemeProvider>
    <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
  </ThemeProvider>,
);

// Pages are React.lazy. Load them up front so findBy* timeouts measure rendering,
// not a cold-cache transform of the page modules (seen once as a flaky failure).
beforeAll(() => Promise.all([import('../pages/Home'), import('../pages/CaseStudy'), import('../pages/NotFound')]));

afterEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

test('renders the portfolio identity', async () => {
  renderAt('/');
  // The first render in a busy parallel run can take a while; allow it.
  expect(await screen.findByRole('heading', { level: 1, name: /Bichu Devnarayan/i }, { timeout: 5000 })).toBeInTheDocument();
});

test('hero content and CTAs are present immediately, canvas is decorative', async () => {
  const { container } = renderAt('/');
  await screen.findByRole('heading', { level: 1 });
  expect(screen.getByRole('link', { name: /view work/i })).toHaveAttribute('href', '/#work');
  const hero = container.querySelector('#hero');
  // The tagline is split into one span per word.
  expect(hero).toHaveTextContent('I build vision models and the products around them.');
  expect(within(hero).getByRole('link', { name: /resume/i })).toHaveAttribute('href', '/assets/resume.pdf');
  expect(screen.getByRole('img', { name: /portrait of bichu devnarayan/i })).toHaveAttribute('width', '868');
  expect(container.querySelector('#hero canvas')).toHaveAttribute('aria-hidden', 'true');
});

test('renders the 404 page for unknown paths', async () => {
  renderAt('/nope');
  expect(await screen.findByRole('heading', { name: /no detections found/i })).toBeInTheDocument();
});

test('renders the skip link, nav landmarks and resume link', () => {
  renderAt('/');
  expect(screen.getByRole('link', { name: /skip to content/i })).toHaveAttribute('href', '#main');
  const nav = screen.getByRole('navigation', { name: /primary/i });
  expect(within(nav).getByRole('link', { name: /resume/i })).toHaveAttribute('href', '/assets/resume.pdf');
});

test('theme cycles, persists to localStorage and survives a remount', () => {
  const { unmount } = renderAt('/');
  // jsdom has no matchMedia, so the system default resolves to dark.
  expect(document.documentElement).not.toHaveAttribute('data-theme');

  fireEvent.click(screen.getByRole('button', { name: /theme: dark/i }));
  expect(window.localStorage.getItem('theme')).toBe('light');
  expect(document.documentElement).toHaveAttribute('data-theme', 'light');

  fireEvent.click(screen.getByRole('button', { name: /theme: light/i }));
  expect(window.localStorage.getItem('theme')).toBe('signal');

  unmount();
  renderAt('/');
  expect(screen.getByRole('button', { name: /theme: signal/i })).toBeInTheDocument();
});

test('theme clicks are ignored while a view transition is running', async () => {
  // Real browsers run the update callback on a later frame and finish after the
  // reveal animation; hold both until the test releases them.
  const transitions = [];
  document.startViewTransition = (update) => {
    let finish;
    const finished = new Promise((resolve) => { finish = resolve; });
    transitions.push({ update, finish });
    return { ready: Promise.resolve(), finished };
  };
  try {
    renderAt('/');
    const button = screen.getByRole('button', { name: /theme: dark/i });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(transitions).toHaveLength(1);

    act(() => transitions[0].update());
    expect(window.localStorage.getItem('theme')).toBe('light');

    await act(async () => transitions[0].finish());
    fireEvent.click(screen.getByRole('button', { name: /theme: light/i }));
    expect(transitions).toHaveLength(2);
    act(() => transitions[1].update());
    expect(document.documentElement).toHaveAttribute('data-theme', 'signal');
  } finally {
    delete document.startViewTransition;
  }
});

test('mobile menu toggles and closes on Escape', () => {
  renderAt('/');
  const toggle = screen.getByRole('button', { name: /open menu/i });
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');

  fireEvent.keyDown(document, { key: 'Escape' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(toggle).toHaveFocus();
});
