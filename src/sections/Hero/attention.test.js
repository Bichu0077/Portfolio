import { installIntersectionObserverMock, installRafMock, setDocumentHidden } from '../../testUtils/animationMocks';
import { profile } from '../../data/profile';
import { COLS, ROWS, WORD_MS, buildLut, createAttention, hasFocus, weightsFor } from './attention';

const WORDS = profile.tagline.split(' ');

// A canvas context whose drawing methods are no-ops (jsdom has no canvas).
const fakeContext = () => new Proxy({
  getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
}, {
  get: (target, key) => (key in target ? target[key] : () => {}),
  set: () => true,
});

let raf;
let io;
let resizeObservers;
let getContext;
beforeEach(() => {
  raf = installRafMock();
  io = installIntersectionObserverMock();
  resizeObservers = new Set();
  window.ResizeObserver = class {
    constructor() { resizeObservers.add(this); }

    observe() {}

    disconnect() { resizeObservers.delete(this); }
  };
  getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = fakeContext;
});
afterEach(() => {
  raf.restore();
  io.restore();
  delete window.ResizeObserver;
  HTMLCanvasElement.prototype.getContext = getContext;
  setDocumentHidden(false);
});

function setup({ reducedMotion = false } = {}) {
  const canvas = document.createElement('canvas');
  const img = document.createElement('img');
  Object.defineProperties(img, { complete: { value: true }, naturalWidth: { value: 14 }, naturalHeight: { value: 22 } });
  const onWord = jest.fn();
  const attention = createAttention({ canvas, img, words: WORDS, reducedMotion, onWord });
  return { attention, canvas, onWord };
}

const run = (ms) => { for (let t = 0; t < ms; t += 16) raf.frame(16); };

test('weights cover the grid, stay in 0..1, and differ by word', () => {
  const vision = weightsFor('vision');
  expect(vision).toHaveLength(COLS * ROWS);
  expect(Math.max(...vision)).toBeLessThanOrEqual(1);
  expect(Math.min(...vision)).toBeGreaterThanOrEqual(0);
  expect(vision).not.toEqual(weightsFor('products'));
  // Punctuation and case don't matter; unknown words rest on the whole person.
  expect(weightsFor('Vision.')).toEqual(vision);
  expect(weightsFor('zebra')).toEqual(weightsFor(null));
  expect(WORDS.filter(hasFocus).length).toBeGreaterThan(3);
});

test('the colour table runs from the first stop to the last', () => {
  const lut = buildLut(['#000000', '#ff0000', '#ffffff']);
  expect([...lut.slice(0, 3)]).toEqual([0, 0, 0]);
  expect([...lut.slice(-3)]).toEqual([255, 255, 255]);
});

test('play() visits each focused word once, rests, and the single loop stops', () => {
  const { attention, onWord } = setup();
  attention.play();
  expect(raf.pending).toBe(1);
  attention.play();
  expect(raf.pending).toBe(1);

  const focused = WORDS.map((word, i) => (hasFocus(word) ? i : -1)).filter((i) => i >= 0);
  run(WORD_MS * (focused.length + 1) + 2000);
  expect(onWord.mock.calls.map(([index]) => index)).toEqual([...focused, null]);
  expect(raf.pending).toBe(0);
  attention.destroy();
});

test('focus() cancels the sequence', () => {
  const { attention, onWord } = setup();
  attention.play();
  run(100);
  onWord.mockClear();
  attention.focus(2);
  run(WORD_MS * 12);
  expect(onWord).not.toHaveBeenCalled();
  expect(raf.pending).toBe(0);
  attention.destroy();
});

test('pauses off screen and in a hidden tab, without stacking loops', () => {
  const { attention } = setup();
  attention.play();
  io.setIntersecting(false);
  expect(raf.pending).toBe(0);
  io.setIntersecting(true);
  io.setIntersecting(true);
  expect(raf.pending).toBe(1);
  setDocumentHidden(true);
  expect(raf.pending).toBe(0);
  setDocumentHidden(false);
  expect(raf.pending).toBe(1);
  attention.destroy();
});

test('destroy() stops the loop and every observer', () => {
  const { attention } = setup();
  attention.play();
  attention.destroy();
  expect(raf.pending).toBe(0);
  expect(io.active).toBe(0);
  expect(resizeObservers.size).toBe(0);
  attention.focus(1);
  expect(raf.pending).toBe(0);
});

test('reduced motion never schedules a frame', () => {
  const { attention, canvas, onWord } = setup({ reducedMotion: true });
  expect(canvas.dataset.ready).toBe('');
  attention.play();
  attention.focus(2);
  io.setIntersecting(true);
  setDocumentHidden(false);
  expect(raf.pending).toBe(0);
  expect(onWord).not.toHaveBeenCalled();
  attention.destroy();
});
