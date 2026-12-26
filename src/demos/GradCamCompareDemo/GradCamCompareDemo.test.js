import { act, fireEvent, render, screen } from '@testing-library/react';
import GradCamCompareDemo, { MANIFEST_URL } from './GradCamCompareDemo';
import { KEYFRAMES, sweepAt } from '../ImageCompareDemo/sweep';

const MANIFEST = {
  samples: [
    { id: 'blade1', label: 'Blade 1', before: '/assets/thermal/blade1-baseline.webp', after: '/assets/thermal/blade1-bifpn.webp', width: 640, height: 512, alt: 'Turbine blade, thermal' },
    { id: 'hub2', label: 'Hub 2', before: '/assets/thermal/hub2-baseline.webp', after: '/assets/thermal/hub2-bifpn.webp', width: 640, height: 512, alt: 'Turbine hub, thermal' },
  ],
};

const json = (body) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });

let originalMatchMedia;
beforeEach(() => {
  originalMatchMedia = window.matchMedia;
  window.matchMedia = (query) => ({ matches: query.includes('prefers-reduced-motion'), addEventListener() {}, removeEventListener() {} });
});
afterEach(() => {
  window.matchMedia = originalMatchMedia;
  delete global.fetch;
});

async function renderWith(manifest) {
  global.fetch = jest.fn((url) => (url === MANIFEST_URL ? json(manifest) : Promise.resolve({ ok: false, status: 404 })));
  render(<GradCamCompareDemo />);
}

test('the sweep passes through each keyframe position', () => {
  KEYFRAMES.forEach((k) => expect(sweepAt(k.at).position).toBeCloseTo(k.position));
  expect(sweepAt(-50).position).toBe(50);
  expect(sweepAt(1e9).position).toBe(50);
});

test('with an empty manifest it shows the placeholder and the TODO', async () => {
  await renderWith({ samples: [] });
  expect(await screen.findByText(/TODO\(bichu\): copy 3–4 Grad-CAM pairs/)).toBeInTheDocument();
  expect(screen.getByText(/Ongoing project/)).toBeInTheDocument();
});

test('the manifest drives the image picker', async () => {
  await renderWith(MANIFEST);
  const before = await screen.findByRole('img', { name: 'Turbine blade, thermal — baseline' });
  expect(before).toHaveAttribute('src', '/assets/thermal/blade1-baseline.webp');
  expect(screen.getByRole('img', { name: 'Turbine blade, thermal — 5-level BiFPN' }))
    .toHaveAttribute('src', '/assets/thermal/blade1-bifpn.webp');

  fireEvent.click(screen.getByRole('radio', { name: 'Hub 2' }));
  expect(screen.getByRole('img', { name: 'Turbine hub, thermal — baseline' }))
    .toHaveAttribute('src', '/assets/thermal/hub2-baseline.webp');
  expect(screen.getByRole('radio', { name: 'Hub 2' })).toBeChecked();
});

test('step mode walks the sweep; the keyboard takes over the divider', async () => {
  await renderWith(MANIFEST);
  const slider = await screen.findByRole('slider');
  expect(slider).toHaveAttribute('aria-valuenow', '50');

  act(() => {
    fireEvent.click(screen.getByRole('button', { name: /next step/i }));
  });
  expect(slider).toHaveAttribute('aria-valuenow', '85');
  expect(screen.getByRole('status')).toHaveTextContent(/Mostly the baseline/);

  fireEvent.keyDown(slider, { key: 'Home' });
  expect(slider).toHaveAttribute('aria-valuenow', '0');
  expect(screen.getByRole('status')).toHaveTextContent('0% baseline, 100% 5-level BiFPN.');
  // The visitor's position wins: the sweep is over until Replay.
  expect(screen.getByRole('button', { name: /next step/i })).toBeDisabled();

  fireEvent.click(screen.getByRole('button', { name: /replay/i }));
  expect(slider).toHaveAttribute('aria-valuenow', '50');
});

test('a missing manifest falls back to the placeholder', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 404 }));
  render(<GradCamCompareDemo />);
  expect(await screen.findByText(/TODO\(bichu\)/)).toBeInTheDocument();
});
