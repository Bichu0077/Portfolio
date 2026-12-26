// The hero's attention map: the portrait drawn through the theme's colour map,
// with the patches a tagline word "attends to" shown as the real photo. The
// weights are hand-placed illustrations, not model output. Plain JS, one rAF
// loop that runs only while something is changing, the hero is on screen and the
// tab is visible.

export const COLS = 14;
export const ROWS = 22;
const ASPECT = ROWS / COLS;
export const WORD_MS = 620;
const SETTLE_RATE = 0.012; // per ms, exponential approach
const EPSILON = 0.004;
const MAX_DPR = 2;
const FOCUS_Y = 0.3; // matches the photo's object-position

// Blobs on the portrait: [x, y, radius, strength] in 0..1 photo coordinates.
const FOCUS = {
  i: [[0.37, 0.3, 0.13, 1]],
  build: [[0.46, 0.57, 0.17, 1], [0.64, 0.6, 0.12, 0.9]],
  vision: [[0.37, 0.27, 0.1, 1.3]],
  models: [[0.37, 0.23, 0.13, 1]],
  products: [[0.42, 0.57, 0.1, 1], [0.66, 0.6, 0.1, 1]],
  around: [[0.1, 0.45, 0.16, 1], [0.86, 0.5, 0.18, 0.9]],
};
// Resting state, and any word without an entry: the whole person.
const PERSON = [[0.37, 0.27, 0.13, 1.2], [0.5, 0.52, 0.18, 1.2], [0.52, 0.72, 0.18, 1.1], [0.52, 0.92, 0.17, 1]];

const normalise = (word) => word.toLowerCase().replace(/[^a-z]/g, '');

/** True for words with their own focus; the intro sequence visits only these. */
export const hasFocus = (word) => Object.hasOwn(FOCUS, normalise(word));

/** Patch weights (0..1, row-major, COLS × ROWS) for a word, or the resting map for null. */
export function weightsFor(word) {
  const blobs = (word && FOCUS[normalise(word)]) || PERSON;
  const weights = new Float32Array(COLS * ROWS);
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const x = (col + 0.5) / COLS;
      const y = (row + 0.5) / ROWS;
      let sum = 0;
      blobs.forEach(([bx, by, radius, strength]) => {
        const distance = (x - bx) ** 2 + ((y - by) * ASPECT) ** 2;
        sum += strength * Math.exp(-distance / (2 * radius * radius));
      });
      weights[row * COLS + col] = Math.min(1, sum);
    }
  }
  return weights;
}

const parseHex = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) || 0);

/** 256-entry RGB lookup table through evenly spaced hex stops. */
export function buildLut(stops) {
  const colours = stops.map(parseHex);
  const lut = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i += 1) {
    const position = (i / 255) * (colours.length - 1);
    const index = Math.min(Math.floor(position), colours.length - 2);
    for (let c = 0; c < 3; c += 1) {
      lut[i * 3 + c] = colours[index][c] + (colours[index + 1][c] - colours[index][c]) * (position - index);
    }
  }
  return lut;
}

function readStops() {
  const computed = getComputedStyle(document.documentElement);
  return [0, 1, 2, 3, 4, 5].map((i) => computed.getPropertyValue(`--map-${i}`).trim() || '#000000');
}

const NOOP = { focus() {}, play() {}, refreshStyle() {}, destroy() {} };

/**
 * @param {object} options
 * @param {HTMLCanvasElement} options.canvas covers the photo exactly
 * @param {HTMLImageElement} options.img
 * @param {string[]} options.words
 * @param {boolean} options.reducedMotion  jump between maps; play() does nothing
 * @param {(index: number|null) => void} options.onWord  the word the sequence is on
 */
export function createAttention({ canvas, img, words, reducedMotion, onWord }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return NOOP;

  const current = weightsFor(null);
  let goal = weightsFor(null);
  let thermal = null;
  let sequence = null; // { indexes, elapsed, at }
  let raf = 0;
  let last = 0;
  let onScreen = true;
  let destroyed = false;

  function buildThermal() {
    const width = img.naturalWidth;
    const height = img.naturalHeight;
    if (!width || !height) return;
    const buffer = document.createElement('canvas');
    buffer.width = width;
    buffer.height = height;
    const bufferCtx = buffer.getContext('2d');
    bufferCtx.drawImage(img, 0, 0, width, height);
    const pixels = bufferCtx.getImageData(0, 0, width, height);
    const { data } = pixels;
    const lut = buildLut(readStops());
    for (let i = 0; i < data.length; i += 4) {
      // Inverted luminance: the darker figure reads as warm against a cool corridor.
      const luminance = data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
      const heat = Math.max(0, Math.min(255, Math.round((225 - luminance) * 1.1)));
      data[i] = lut[heat * 3];
      data[i + 1] = lut[heat * 3 + 1];
      data[i + 2] = lut[heat * 3 + 2];
    }
    bufferCtx.putImageData(pixels, 0, 0);
    thermal = buffer;
    canvas.dataset.ready = '';
  }

  function draw() {
    if (!thermal) return;
    const { width, height } = canvas;
    const imageWidth = img.naturalWidth;
    const imageHeight = img.naturalHeight;
    const scale = Math.max(width / imageWidth, height / imageHeight);
    const left = (width - imageWidth * scale) / 2;
    const top = (height - imageHeight * scale) * FOCUS_Y;
    ctx.globalAlpha = 1;
    ctx.drawImage(thermal, left, top, imageWidth * scale, imageHeight * scale);

    const cellWidth = imageWidth / COLS;
    const cellHeight = imageHeight / ROWS;
    for (let row = 0; row < ROWS; row += 1) {
      const y0 = Math.round(top + row * cellHeight * scale);
      const y1 = Math.round(top + (row + 1) * cellHeight * scale);
      for (let col = 0; col < COLS; col += 1) {
        const weight = current[row * COLS + col];
        if (weight > 0.03) {
          const x0 = Math.round(left + col * cellWidth * scale);
          const x1 = Math.round(left + (col + 1) * cellWidth * scale);
          ctx.globalAlpha = weight;
          ctx.drawImage(img, col * cellWidth, row * cellHeight, cellWidth, cellHeight, x0, y0, x1 - x0, y1 - y0);
        }
      }
    }
  }

  function measure() {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    draw();
  }

  function advanceSequence(dt) {
    sequence.elapsed += dt;
    const at = Math.floor(sequence.elapsed / WORD_MS);
    if (at === sequence.at) return;
    const done = at >= sequence.indexes.length;
    const index = done ? null : sequence.indexes[at];
    sequence = done ? null : { ...sequence, at };
    goal = weightsFor(index === null ? null : words[index]);
    onWord(index);
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(100, Math.max(0, now - last));
    last = now;
    if (sequence) advanceSequence(dt);
    const mix = 1 - Math.exp(-SETTLE_RATE * dt);
    let largest = 0;
    for (let i = 0; i < current.length; i += 1) {
      const difference = goal[i] - current[i];
      current[i] += difference * mix;
      largest = Math.max(largest, Math.abs(difference));
    }
    draw();
    if (sequence || largest > EPSILON) schedule();
  }

  function schedule() {
    if (raf || destroyed || !onScreen || document.hidden) return;
    raf = requestAnimationFrame(frame);
  }

  function wake() {
    if (raf || reducedMotion) return;
    last = performance.now();
    schedule();
  }

  function sleep() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function setGoal(next) {
    goal = next;
    if (!reducedMotion) {
      wake();
      return;
    }
    current.set(goal);
    draw();
  }

  function onVisibility() {
    if (document.hidden) sleep();
    else wake();
  }

  function onLoad() {
    buildThermal();
    measure();
  }

  const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
  resizeObserver?.observe(canvas);
  const intersectionObserver = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    if (onScreen) wake();
    else sleep();
  });
  intersectionObserver?.observe(canvas);
  document.addEventListener('visibilitychange', onVisibility);
  img.addEventListener('load', onLoad);
  if (img.complete) onLoad();

  return {
    /** Attend to one word (null: rest). Cancels a running sequence. */
    focus(index) {
      sequence = null;
      setGoal(weightsFor(index === null ? null : words[index]));
    },
    /** Step through every word that has a focus, then rest. */
    play() {
      if (reducedMotion) return;
      const indexes = words.map((word, i) => (hasFocus(word) ? i : -1)).filter((i) => i >= 0);
      sequence = { indexes, elapsed: 0, at: -1 };
      wake();
    },
    refreshStyle() {
      buildThermal();
      draw();
    },
    destroy() {
      destroyed = true;
      sleep();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      img.removeEventListener('load', onLoad);
    },
  };
}
