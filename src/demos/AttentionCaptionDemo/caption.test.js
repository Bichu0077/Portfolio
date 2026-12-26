import fs from 'fs';
import path from 'path';
import { nextEventTime, normaliseSample, parseColor, planRun, rampColor, rowsSumToOne, stateAt } from './caption';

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

test('fixture attention rows sum to ~1', () => {
  expect(rowsSumToOne(FIXTURE.attention)).toBe(true);
  expect(rowsSumToOne([[0.5, 0.2]])).toBe(false);
});

test('normaliseSample flattens 2-D rows and makes every row sum to exactly 1', () => {
  const sample = normaliseSample({ caption_tokens: ['x', 'y'], grid: [2, 2], attention: [[[1, 1], [1, 1]], [2, 0, 0, 2]] });
  expect(sample.attention[0]).toEqual([0.25, 0.25, 0.25, 0.25]);
  sample.attention.forEach((row) => expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10));
});

test('normaliseSample rejects malformed data with a readable error', () => {
  expect(() => normaliseSample({ ...FIXTURE, grid: [2] })).toThrow(/grid/);
  expect(() => normaliseSample({ ...FIXTURE, attention: FIXTURE.attention.slice(1) })).toThrow(/one row per caption token/);
  expect(() => normaliseSample({ ...FIXTURE, attention: FIXTURE.attention.map(() => [1, 2]) })).toThrow(/6 non-negative/);
});

test('the colour ramp runs violet → coral → lime', () => {
  const stops = ['#7c5cff', '#ff5d73', '#c6ff3d'].map(parseColor);
  expect(rampColor(stops, 0)).toEqual([124, 92, 255]);
  expect(rampColor(stops, 0.5)).toEqual([255, 93, 115]);
  expect(rampColor(stops, 1)).toEqual([198, 255, 61]);
  expect(parseColor('rgb(1, 2, 3)')).toEqual([1, 2, 3]);
  expect(parseColor('nonsense')).toBeNull();
});

test('words appear one at a time, after the encoder and region-token stages', () => {
  const sample = normaliseSample(FIXTURE);
  const plan = planRun(sample);
  let t = 0;
  const seen = [];
  for (let i = 0; i < 20 && !stateAt(plan, sample, t).done; i += 1) {
    const { stage, tokenIndex } = stateAt(plan, sample, t);
    seen.push(`${stage}:${tokenIndex}`);
    t = nextEventTime(plan, t);
  }
  expect(seen).toEqual(['encoder:-1', 'tokens:-1', 'decoder:0', 'decoder:1', 'decoder:2', 'decoder:3', 'decoder:4']);
  expect(stateAt(plan, sample, t).done).toBe(true);
});

// Whatever is actually shipped in public/assets/caption must load and sum to ~1.
test('every shipped sample in public/assets/caption is valid', () => {
  const publicDir = path.join(__dirname, '../../../public');
  const manifest = JSON.parse(fs.readFileSync(path.join(publicDir, 'assets/caption/manifest.json'), 'utf8'));
  expect(Array.isArray(manifest.samples)).toBe(true);
  manifest.samples.forEach((entry) => {
    const raw = JSON.parse(fs.readFileSync(path.join(publicDir, entry.data), 'utf8'));
    expect(rowsSumToOne(raw.attention)).toBe(true);
    expect(() => normaliseSample(raw)).not.toThrow();
    expect(fs.existsSync(path.join(publicDir, entry.image))).toBe(true);
  });
});
