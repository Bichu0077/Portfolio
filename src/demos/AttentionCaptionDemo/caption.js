/*
 * Attention-caption walkthrough for the captioning paper. Pure functions, no React.
 *
 * Data lives in public/assets/caption/:
 *   manifest.json   { samples: [{ id, label, image, data, width, height, alt }] }
 *   <sample>.json   { caption_tokens: string[], grid: [rows, cols],
 *                     attention: number[][] }   one row per caption token,
 *                                                rows*cols weights, row-major
 *
 * The shipped JSON is hand-authored and illustrative. Real CA-GRU cross-attention
 * exports in the same shape can replace it with no code changes.
 * TODO(bichu): export real per-token attention from the CA-GRU decoder (and
 * a few Flickr30k test images) into public/assets/caption/.
 */

export const MANIFEST_URL = '/assets/caption/manifest.json';

export const PIPELINE = [
  { id: 'encoder', label: 'DINO Swin-L', detail: 'frozen detector backbone' },
  { id: 'tokens', label: '1536-d region tokens', detail: 'one per grid cell' },
  { id: 'decoder', label: 'CA-GRU', detail: 'cross-attention + gated fusion' },
];

export const TIMING = { tokens: 1000, firstWord: 2000, perWord: 900, tail: 1200 };

const ROW_TOLERANCE = 0.05;

/**
 * Checks a sample and returns it with attention rows normalised to sum to 1
 * (2-D rows are flattened). Throws with a readable message if the shape is off.
 */
export function normaliseSample(raw) {
  const { caption_tokens: tokens, grid, attention } = raw ?? {};
  if (!Array.isArray(tokens) || tokens.length === 0) throw new Error('caption_tokens must be a non-empty array');
  if (!Array.isArray(grid) || grid.length !== 2 || !grid.every((n) => Number.isInteger(n) && n > 0)) {
    throw new Error('grid must be [rows, cols]');
  }
  if (!Array.isArray(attention) || attention.length !== tokens.length) {
    throw new Error('attention needs one row per caption token');
  }
  const cells = grid[0] * grid[1];
  const rows = attention.map((row, i) => {
    const flat = row.flat();
    if (flat.length !== cells || flat.some((v) => typeof v !== 'number' || v < 0)) {
      throw new Error(`attention row ${i} must have ${cells} non-negative weights`);
    }
    const sum = flat.reduce((a, b) => a + b, 0);
    if (sum <= 0) throw new Error(`attention row ${i} is all zeros`);
    return flat.map((v) => v / sum);
  });
  return { tokens, rows: grid[0], cols: grid[1], attention: rows };
}

/** True when every row sums to 1 within tolerance (checks raw, un-normalised data). */
export function rowsSumToOne(attention, tolerance = ROW_TOLERANCE) {
  return attention.every((row) => Math.abs(row.flat().reduce((a, b) => a + b, 0) - 1) <= tolerance);
}

/** '#rrggbb' or 'rgb(r, g, b)' → [r, g, b]; anything else → null. */
export function parseColor(value) {
  const text = String(value).trim();
  const hex = /^#([0-9a-f]{6})$/i.exec(text);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16));
  const rgb = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(text);
  return rgb ? rgb.slice(1, 4).map(Number) : null;
}

/** Colour at v ∈ [0, 1] along evenly spaced stops (violet → coral → lime). */
export function rampColor(stops, v) {
  const x = Math.min(1, Math.max(0, v)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  const f = x - i;
  return stops[i].map((c, k) => Math.round(c + (stops[i + 1][k] - c) * f));
}

export function planRun(sample) {
  const words = sample.tokens.length;
  const wordAt = (i) => TIMING.firstWord + i * TIMING.perWord;
  return { words, wordAt, duration: wordAt(words - 1) + TIMING.tail };
}

/** What the demo shows at demo time t (ms). */
export function stateAt(plan, sample, t) {
  let tokenIndex = -1;
  for (let i = 0; i < plan.words; i += 1) if (plan.wordAt(i) <= t) tokenIndex = i;
  const stage = tokenIndex >= 0 ? 'decoder' : t >= TIMING.tokens ? 'tokens' : 'encoder';
  const done = t >= plan.duration;

  let status;
  if (stage === 'encoder') status = 'DINO Swin-L encodes the image.';
  else if (stage === 'tokens') status = `The image becomes a ${sample.rows}×${sample.cols} grid of 1536-d region tokens.`;
  else if (done) status = `Caption complete: “${sample.tokens.join(' ')}”. Hover or focus a word to see where it looked.`;
  else status = `Generating “${sample.tokens[tokenIndex]}”: the decoder attends to the bright regions.`;

  return { stage, tokenIndex, status, done };
}

export function nextEventTime(plan, t) {
  const times = [TIMING.tokens, ...Array.from({ length: plan.words }, (_, i) => plan.wordAt(i))];
  const next = times.find((at) => at > t);
  return next ?? plan.duration;
}
