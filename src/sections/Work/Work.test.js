import { fireEvent, render, screen, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import Work from './Work';
import { VIEW_STORAGE_KEY } from './workConfig';

function renderWork(path = '/') {
  const router = createMemoryRouter([{ path: '/', element: <Work /> }], { initialEntries: [path] });
  const utils = render(<RouterProvider router={router} />);
  return { ...utils, router };
}

const projectLinks = () => within(screen.getByRole('region', { name: /selected work/i }))
  .queryAllByRole('link')
  .map((link) => link.textContent);

afterEach(() => window.localStorage.clear());

test('filter chips filter the projects', () => {
  renderWork();
  expect(projectLinks()).toHaveLength(6);

  fireEvent.click(screen.getByRole('button', { name: 'ML' }));
  expect(projectLinks()).toEqual(['IAMA-Net — Steel Surface Defect Detection', 'AstroBot — RAG Chatbot']);
  expect(screen.getByRole('button', { name: 'ML' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByText('2 of 6 projects')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Research' }));
  expect(projectLinks()).toEqual([
    'Vision-Language Image Captioning (IEEE GCON 2026)',
    'Explainable Thermal Anomaly Detection for Wind Turbines',
  ]);
});

test('the URL reflects the filter without adding history entries', () => {
  const { router } = renderWork();
  fireEvent.click(screen.getByRole('button', { name: 'Web' }));
  expect(router.state.location.search).toBe('?filter=web');
  expect(router.state.location.hash).toBe('#work');
  expect(router.state.historyAction).toBe('REPLACE');

  fireEvent.click(screen.getByRole('button', { name: 'All' }));
  expect(router.state.location.search).toBe('');
});

test('a shared ?filter= URL opens filtered', () => {
  renderWork('/?filter=research');
  expect(screen.getByRole('button', { name: 'Research' })).toHaveAttribute('aria-pressed', 'true');
  expect(projectLinks()).toHaveLength(2);
});

test('unknown filter values fall back to All', () => {
  renderWork('/?filter=nope');
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
  expect(projectLinks()).toHaveLength(6);
});

test('the view toggle switches to a table and persists', () => {
  const { unmount } = renderWork();
  expect(screen.queryByRole('table')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /list/i }));
  expect(window.localStorage.getItem(VIEW_STORAGE_KEY)).toBe('"list"');
  const table = screen.getByRole('table');
  expect(within(table).getAllByRole('columnheader').map((th) => th.textContent))
    .toEqual(['Year', 'Title', 'Category', 'Stack', 'Status']);
  expect(within(table).getByRole('link', { name: 'CodeLens' })).toHaveAttribute('href', '/work/codelens');

  unmount();
  renderWork();
  expect(screen.getByRole('table')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /list/i })).toHaveAttribute('aria-pressed', 'true');
});

test('bands link to case studies, carry a figure and a colour-map step', () => {
  const { container } = renderWork();
  expect(screen.getByRole('link', { name: 'TurfTrack' })).toHaveAttribute('href', '/work/turftrack');
  // Figures repeat the text beside them, so they are hidden from assistive tech here.
  expect(container.querySelectorAll('#work svg[viewBox="0 0 640 360"][aria-hidden="true"]')).toHaveLength(6);
  expect([...container.querySelectorAll('#work [data-heat]')].map((band) => band.dataset.heat))
    .toEqual(['1', '2', '3', '4', '4', '4']);
});
