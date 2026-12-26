import {
  CHUNKS, PARAGRAPH, QUERIES, STAGES, answerCoverage, naiveChunks, nextEventTime, planRun, semanticChunks, stateAt,
} from './chunking';

const endsSentence = (text) => /[.?!]$/.test(text);
const boundaries = (chunks) => {
  // Word offsets where each chunk's new (non-overlap) text ends.
  let offset = 0;
  return chunks.map((c) => {
    offset += (c.overlap ? c.text.slice(c.overlap.length) : c.text).trim().split(/\s+/).length;
    return offset;
  });
};

test('the paragraph is about 150 words', () => {
  const n = PARAGRAPH.join(' ').split(/\s+/).length;
  expect(n).toBeGreaterThanOrEqual(130);
  expect(n).toBeLessThanOrEqual(170);
});

test('the two strategies cut the paragraph at different places', () => {
  expect(boundaries(CHUNKS.naive)).not.toEqual(boundaries(CHUNKS.semantic));
  // Naive cuts mid-sentence; semantic never does.
  expect(CHUNKS.naive.some((c) => !endsSentence(c.text))).toBe(true);
  CHUNKS.semantic.forEach((c) => expect(endsSentence(c.text)).toBe(true));
});

test('semantic chunks repeat the previous chunk’s last sentence as overlap', () => {
  const chunks = semanticChunks();
  expect(chunks[0].overlap).toBe('');
  chunks.slice(1).forEach((chunk, i) => {
    expect(chunk.overlap).not.toBe('');
    expect(chunk.text.startsWith(chunk.overlap)).toBe(true);
    expect(chunks[i].text.endsWith(chunk.overlap)).toBe(true);
  });
});

test('naive chunks cover the paragraph exactly once, with no overlap', () => {
  expect(naiveChunks().map((c) => c.text).join(' ')).toBe(PARAGRAPH.join(' '));
});

test('the split-answer query is answered only by semantic chunking', () => {
  const remnant = QUERIES.find((q) => q.id === 'remnant');
  // No naive chunk holds the whole answer: it straddles a boundary.
  expect(CHUNKS.naive.every((c) => answerCoverage(c.text, remnant.answer) !== 'full')).toBe(true);

  const { naive, semantic } = planRun('remnant').results;
  expect(naive.coverage).toBe('partial');
  expect(semantic.coverage).toBe('full');
});

test('every query has a full answer under semantic chunking; one control works for both', () => {
  QUERIES.forEach((q) => expect(planRun(q.id).results.semantic.coverage).toBe('full'));
  expect(QUERIES.some((q) => planRun(q.id).results.naive.coverage === 'full')).toBe(true);
});

test('stages advance in order and the run ends', () => {
  const plan = planRun('remnant');
  let t = 0;
  const seen = [stateAt(plan, t).stage];
  for (let i = 0; i < 20 && !stateAt(plan, t).done; i += 1) {
    t = nextEventTime(plan, t);
    seen.push(stateAt(plan, t).stage);
  }
  expect(stateAt(plan, t).done).toBe(true);
  expect([...new Set(seen)]).toEqual(STAGES.map((s) => s.id));
});
