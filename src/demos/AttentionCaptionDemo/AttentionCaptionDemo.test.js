import { act, fireEvent, render, screen, within } from '@testing-library/react';
import AttentionCaptionDemo from './AttentionCaptionDemo';
import { MANIFEST_URL } from './caption';

const FIXTURE = {
  caption_tokens: ['a', 'dog', 'runs', 'on', 'grass'],
  grid: [2, 3],
  attention: [
    [0.2, 0.2, 0.1, 0.2, 0.2, 0.1],
    [0.05, 0.7, 0.1, 0.05, 0.05, 0.05],
    [0.05, 0.4, 0.05, 0.1, 0.35, 0.05],
    [0.1, 0.1, 0.1, 0.25, 0.2, 0.25],
    [0.02, 0.02, 0.02, 0.3, 0.34, 0.3],
  ],
};
const SECOND = { caption_tokens: ['two', 'boats'], grid: [1, 2], attention: [[0.5, 0.5], [0.1, 0.9]] };
const MANIFEST = {
  samples: [
    { id: 'dog', label: 'Dog', image: '/assets/caption/dog.jpg', data: '/assets/caption/dog.json', width: 640, height: 480, alt: 'A dog on grass' },
    { id: 'boats', label: 'Boats', image: '/assets/caption/boats.jpg', data: '/assets/caption/boats.json', width: 640, height: 480, alt: 'Two boats' },
  ],
};

const json = (body) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });
const mockFetch = (routes) => {
  global.fetch = jest.fn((url) => (url in routes ? routes[url]() : Promise.resolve({ ok: false, status: 404 })));
};

let originalMatchMedia;
beforeEach(() => {
  originalMatchMedia = window.matchMedia;
  // Reduced motion → step mode, so the caption advances only on "Next step".
  window.matchMedia = (query) => ({ matches: query.includes('prefers-reduced-motion'), addEventListener() {}, removeEventListener() {} });
});
afterEach(() => {
  window.matchMedia = originalMatchMedia;
  delete global.fetch;
});

const nextStep = () => fireEvent.click(screen.getByRole('button', { name: /next step/i }));
const caption = () => screen.getByRole('group', { name: /generated caption/i });
const words = () => within(caption()).queryAllByRole('button').map((b) => b.textContent);

async function renderReady() {
  mockFetch({
    [MANIFEST_URL]: () => json(MANIFEST),
    '/assets/caption/dog.json': () => json(FIXTURE),
    '/assets/caption/boats.json': () => json(SECOND),
  });
  render(<AttentionCaptionDemo />);
  await screen.findByText(/DINO Swin-L encodes the image/);
}

test('with no samples it shows the placeholder and the TODO', async () => {
  mockFetch({ [MANIFEST_URL]: () => json({ samples: [] }) });
  render(<AttentionCaptionDemo />);
  expect(await screen.findByText(/TODO\(bichu\): add images/)).toBeInTheDocument();
  expect(screen.getByText('illustrative attention, not model output')).toBeInTheDocument();
});

test('a missing manifest (the SPA fallback serves HTML) also shows the placeholder', async () => {
  mockFetch({ [MANIFEST_URL]: () => Promise.resolve({ ok: true, json: () => Promise.reject(new SyntaxError('Unexpected token <')) }) });
  render(<AttentionCaptionDemo />);
  expect(await screen.findByText(/TODO\(bichu\)/)).toBeInTheDocument();
});

test('the caption advances word by word, and the pipeline stage follows', async () => {
  await renderReady();
  expect(screen.getByText('illustrative attention, not model output')).toBeInTheDocument();
  const current = () => screen.getByRole('list', { name: /model pipeline/i }).querySelector('[aria-current="step"]');
  expect(current()).toHaveTextContent('DINO Swin-L');

  nextStep();
  expect(current()).toHaveTextContent('1536-d region tokens');
  expect(words()).toEqual([]);

  nextStep();
  expect(current()).toHaveTextContent('CA-GRU');
  expect(words()).toEqual(['a']);
  nextStep();
  expect(words()).toEqual(['a', 'dog']);
  expect(screen.getByText('attention for “dog”')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Generating “dog”');
});

test('hover or focus on a word shows its map; click pins it', async () => {
  await renderReady();
  for (let i = 0; i < 4; i += 1) nextStep(); // a dog runs
  expect(words()).toEqual(['a', 'dog', 'runs']);
  const dog = within(caption()).getByRole('button', { name: /^dog/ });

  fireEvent.focus(dog);
  expect(screen.getByText('attention for “dog”')).toBeInTheDocument();
  fireEvent.blur(dog);
  expect(screen.getByText('attention for “runs”')).toBeInTheDocument();

  fireEvent.mouseEnter(dog);
  expect(screen.getByText('attention for “dog”')).toBeInTheDocument();
  fireEvent.mouseLeave(dog);

  fireEvent.click(dog);
  expect(dog).toHaveAttribute('aria-pressed', 'true');
  nextStep(); // "on" is generated, but the pinned map stays on "dog"
  expect(words()).toContain('on');
  expect(screen.getByText('attention for “dog”')).toBeInTheDocument();

  fireEvent.click(dog);
  expect(dog).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByText('attention for “on”')).toBeInTheDocument();
});

test('the sample picker loads the other image and restarts', async () => {
  await renderReady();
  nextStep();
  nextStep();
  expect(words()).toEqual(['a']);
  await act(async () => {
    fireEvent.click(screen.getByRole('radio', { name: 'Boats' }));
  });
  expect(screen.getByRole('img', { name: 'Two boats' })).toHaveAttribute('src', '/assets/caption/boats.jpg');
  expect(words()).toEqual([]);
  nextStep();
  nextStep();
  expect(words()).toEqual(['two']);
});
