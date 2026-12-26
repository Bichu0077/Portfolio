import { fireEvent, render, screen } from '@testing-library/react';
import IlluminationSliderDemo, { MANIFEST_URL } from './IlluminationSliderDemo';

const json = (body) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });
const renderWith = (manifest) => {
  global.fetch = jest.fn((url) => (url === MANIFEST_URL ? json(manifest) : Promise.resolve({ ok: false, status: 404 })));
  render(<IlluminationSliderDemo />);
};

let originalMatchMedia;
beforeEach(() => {
  originalMatchMedia = window.matchMedia;
  window.matchMedia = (query) => ({ matches: query.includes('prefers-reduced-motion'), addEventListener() {}, removeEventListener() {} });
});
afterEach(() => {
  window.matchMedia = originalMatchMedia;
  delete global.fetch;
});

test('with an empty manifest it shows the placeholder and the TODO', async () => {
  renderWith({ samples: [] });
  expect(await screen.findByText(/TODO\(bichu\): add 2–3 pairs/)).toBeInTheDocument();
});

test('uses the shared slider with original vs normalised', async () => {
  renderWith({
    samples: [{ id: 's1', label: 'Scratch', before: '/assets/iama/s1-original.webp', after: '/assets/iama/s1-normalised.webp', width: 200, height: 200, alt: 'Steel scratch' }],
  });
  const slider = await screen.findByRole('slider');
  expect(screen.getByRole('img', { name: 'Steel scratch — original' })).toHaveAttribute('src', '/assets/iama/s1-original.webp');
  expect(screen.getByRole('img', { name: 'Steel scratch — normalised' })).toHaveAttribute('src', '/assets/iama/s1-normalised.webp');
  // One sample: no picker.
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();

  fireEvent.keyDown(slider, { key: 'End' });
  expect(screen.getByRole('status')).toHaveTextContent('100% original, 0% normalised.');
});
