import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../../app/ThemeProvider';
import { ToastProvider } from '../../app/ToastProvider';
import { routes } from '../../app/routes';
import { fuzzyScore, searchCommands } from './fuzzy';

beforeAll(() => Promise.all([import('../../pages/Home'), import('../../pages/CaseStudy'), import('../../pages/NotFound')]));
afterEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  delete navigator.clipboard;
});

async function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <ThemeProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </ThemeProvider>,
  );
  await screen.findByRole('heading', { level: 1 }, { timeout: 5000 });
  return router;
}

const hotkey = (init = { ctrlKey: true }) => act(() => {
  fireEvent.keyDown(document, { key: 'k', ...init });
});
const dialog = () => screen.queryByRole('dialog', { name: /command palette/i });
const input = () => within(dialog()).getByRole('combobox');
const options = () => within(dialog()).queryAllByRole('option');
const type = (text) => fireEvent.change(input(), { target: { value: text } });
const key = (k) => fireEvent.keyDown(input(), { key: k });
const activeOption = () => document.getElementById(input().getAttribute('aria-activedescendant'));

test('Ctrl+K and Cmd+K toggle it; it is a modal dialog with the input focused', async () => {
  await renderApp();
  expect(dialog()).not.toBeInTheDocument();
  hotkey();
  expect(dialog()).toHaveAttribute('aria-modal', 'true');
  expect(input()).toHaveFocus();
  expect(input()).toHaveAttribute('aria-controls', within(dialog()).getByRole('listbox').id);
  hotkey({ metaKey: true });
  expect(dialog()).not.toBeInTheDocument();
});

test('the nav button opens it too', async () => {
  await renderApp();
  fireEvent.click(screen.getByRole('button', { name: /open command palette/i }));
  expect(dialog()).toBeInTheDocument();
});

test('typing filters fuzzily, with an empty state', async () => {
  await renderApp();
  hotkey();
  const all = options().length;
  expect(all).toBeGreaterThan(10);

  type('astro');
  expect(options()[0]).toHaveTextContent('AstroBot');
  expect(options().length).toBeLessThan(all);

  type('cdlns'); // scattered letters still find CodeLens
  expect(options()[0]).toHaveTextContent('CodeLens');

  type('zzzqqq');
  expect(options()).toHaveLength(0);
  expect(within(dialog()).getByText(/no detections for/)).toBeInTheDocument();
});

test('arrow keys move the active option and Enter navigates to a case study', async () => {
  const router = await renderApp();
  hotkey();
  type('turf');
  expect(activeOption()).toHaveTextContent('TurfTrack');
  expect(activeOption()).toHaveAttribute('aria-selected', 'true');

  type('');
  const first = activeOption();
  key('ArrowDown');
  expect(activeOption()).not.toBe(first);
  expect(first).toHaveAttribute('aria-selected', 'false');
  key('ArrowUp');
  expect(activeOption()).toBe(first);
  key('ArrowUp'); // wraps to the last option
  expect(activeOption()).toBe(options()[options().length - 1]);

  type('codelens');
  act(() => key('Enter'));
  expect(dialog()).not.toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/work/codelens');
  expect(await screen.findByRole('heading', { level: 1, name: 'CodeLens' })).toBeInTheDocument();
});

test('Escape closes it and returns focus to the trigger; Tab stays inside', async () => {
  await renderApp();
  const trigger = screen.getByRole('button', { name: /open command palette/i });
  trigger.focus();
  fireEvent.click(trigger);
  expect(input()).toHaveFocus();

  const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
  input().dispatchEvent(tab);
  expect(tab.defaultPrevented).toBe(true);

  key('Escape');
  expect(dialog()).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

test('a section command navigates to its hash on the home page', async () => {
  const router = await renderApp('/work/astrobot');
  hotkey();
  type('experience');
  act(() => key('Enter'));
  expect(router.state.location.pathname).toBe('/');
  expect(router.state.location.hash).toBe('#experience');
});

test('theme and copy-email commands run their actions', async () => {
  await renderApp();
  hotkey();
  type('signal');
  act(() => key('Enter'));
  expect(document.documentElement).toHaveAttribute('data-theme', 'signal');

  const writeText = jest.fn(() => Promise.resolve());
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  hotkey();
  type('copy email');
  await act(async () => key('Enter'));
  expect(writeText).toHaveBeenCalledWith('bichudnarayan@gmail.com');
  expect(screen.getByText('Copied bichudnarayan@gmail.com')).toBeInTheDocument();
});

test('external links open in a new tab', async () => {
  const open = jest.spyOn(window, 'open').mockImplementation(() => null);
  await renderApp();
  hotkey();
  type('linkedin');
  act(() => key('Enter'));
  expect(open).toHaveBeenCalledWith(expect.stringContaining('linkedin.com'), '_blank', 'noopener,noreferrer');
  open.mockRestore();
});

describe('fuzzy matching', () => {
  test('substrings beat subsequences; word starts beat mid-word', () => {
    expect(fuzzyScore('code', 'CodeLens')).toBeGreaterThan(fuzzyScore('cdl', 'CodeLens'));
    expect(fuzzyScore('lens', 'Code lens')).toBeGreaterThan(fuzzyScore('lens', 'Codelens'));
    expect(fuzzyScore('xyz', 'CodeLens')).toBeNull();
    expect(fuzzyScore('', 'anything')).toBe(0);
  });

  test('label matches outrank keyword-only matches and order breaks ties', () => {
    const commands = [
      { id: 'a', label: 'Open resume', keywords: ['cv'] },
      { id: 'b', label: 'GitHub', keywords: ['resume code'] },
      { id: 'c', label: 'Other' },
    ];
    expect(searchCommands(commands, 'resume').map((c) => c.id)).toEqual(['a', 'b']);
    expect(searchCommands(commands, '  ').map((c) => c.id)).toEqual(['a', 'b', 'c']);
    // Scattered letters match labels, but not keywords.
    expect(searchCommands([{ id: 'x', label: 'Thermal', keywords: ['a big outline unit'] }], 'abou')).toEqual([]);
  });
});
