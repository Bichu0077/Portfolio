/*
 * Chunking simulation for the AstroBot demo. Pure functions, no React:
 *   naiveChunks / semanticChunks split the same paragraph two ways.
 *   retrieve(chunks, query) scores every chunk against the query and picks one.
 *   planRun(queryId) / stateAt(plan, t) script the walkthrough, like the other demos.
 *
 * The similarity is a stand-in for an embedding model: cosine similarity over
 * bags of content words with a light suffix stem. It is deterministic and only
 * here to illustrate retrieval; the scores are labelled "simulated" in the UI.
 */

export const PARAGRAPH = [
  'A star like the Sun spends most of its life fusing hydrogen into helium in its core.',
  'When that hydrogen runs out, the core contracts and heats up while the outer layers swell, and the star becomes a red giant.',
  'Stars born with more than about eight solar masses end very differently.',
  'Their cores collapse in under a second, triggering a core-collapse supernova that can briefly outshine an entire galaxy.',
  'What remains depends on the mass of the collapsed core: below roughly three solar masses it becomes a neutron star, and above that limit it becomes a black hole.',
  'A neutron star packs more mass than the Sun into a sphere about twenty kilometres across.',
  'Lower-mass stars instead shed their outer layers as a planetary nebula, leaving behind a white dwarf that slowly cools over billions of years.',
  'Sun-like stars never get hot enough to fuse carbon, so they never explode as supernovae.',
];

export const NAIVE_WORDS = 28; // fixed window, no overlap: what a plain splitter does
export const SEMANTIC_MAX_WORDS = 60; // sentence-aware budget per chunk
export const OVERLAP_SENTENCES = 1; // each chunk repeats the previous chunk's last sentence

const words = (text) => text.split(/\s+/).filter(Boolean);

/**
 * Chunk shape: { id, text, overlap } where `overlap` is the leading text that
 * repeats the end of the previous chunk ('' when there is none).
 */
export function naiveChunks(sentences = PARAGRAPH, size = NAIVE_WORDS) {
  const all = words(sentences.join(' '));
  const chunks = [];
  for (let i = 0; i < all.length; i += size) {
    chunks.push({ id: chunks.length + 1, text: all.slice(i, i + size).join(' '), overlap: '' });
  }
  return chunks;
}

export function semanticChunks(sentences = PARAGRAPH, { maxWords = SEMANTIC_MAX_WORDS, overlap = OVERLAP_SENTENCES } = {}) {
  const groups = [];
  let current = [];
  let count = 0;
  sentences.forEach((sentence) => {
    const n = words(sentence).length;
    if (current.length && count + n > maxWords) {
      groups.push(current);
      current = current.slice(-overlap);
      count = current.reduce((sum, s) => sum + words(s).length, 0);
    }
    current.push(sentence);
    count += n;
  });
  if (current.length) groups.push(current);

  return groups.map((group, index) => {
    const carried = index === 0 ? [] : group.slice(0, overlap);
    return { id: index + 1, text: group.join(' '), overlap: carried.join(' ') };
  });
}

const STOPWORDS = new Set(('a an the of in into its it is are was be by to and or that this than as at on for with what which '
  + 'when while how does do did their they them there then so from about more most very can after before').split(' '));

// Lower-case, strip punctuation, drop stopwords, and fold simple plurals/verb
// endings so "stars"/"star" and "becomes"/"become" match.
export function terms(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w && !STOPWORDS.has(w))
    .map((w) => w.replace(/(ies|es|s)$/, (m) => (m === 'ies' ? 'y' : '')).replace(/(ing|ed)$/, ''));
}

export function similarity(a, b) {
  const x = new Set(terms(a));
  const y = new Set(terms(b));
  if (!x.size || !y.size) return 0;
  let shared = 0;
  x.forEach((w) => { if (y.has(w)) shared += 1; });
  return shared / Math.sqrt(x.size * y.size);
}

const normalise = (text) => text.toLowerCase().replace(/\s+/g, ' ');

/**
 * 'full'    the chunk contains the whole answer span
 * 'partial' it contains a fragment of it (at least three consecutive words)
 * 'miss'    it contains none of it
 */
export function answerCoverage(chunkText, answer) {
  const chunk = normalise(chunkText);
  const span = normalise(answer);
  if (chunk.includes(span)) return 'full';
  const w = words(span);
  for (let len = w.length - 1; len >= 3; len -= 1) {
    for (let i = 0; i + len <= w.length; i += 1) {
      if (chunk.includes(w.slice(i, i + len).join(' '))) return 'partial';
    }
  }
  return 'miss';
}

/** Scores every chunk and retrieves the best (top-1, ties to the earlier chunk). */
export function retrieve(chunks, query) {
  const scores = chunks.map((chunk) => similarity(query.text, chunk.text));
  const best = scores.reduce((bi, s, i) => (s > scores[bi] ? i : bi), 0);
  const chunk = chunks[best];
  return { scores, chunkId: chunk.id, score: scores[best], coverage: answerCoverage(chunk.text, query.answer) };
}

export const QUERIES = [
  {
    id: 'remnant',
    text: 'What decides whether a collapsed core becomes a neutron star or a black hole?',
    answer: 'below roughly three solar masses it becomes a neutron star, and above that limit it becomes a black hole',
  },
  {
    id: 'size',
    text: 'How big is a neutron star?',
    answer: 'a sphere about twenty kilometres across',
  },
  {
    id: 'sunlike',
    text: 'What is left behind when a lower-mass star dies?',
    answer: 'leaving behind a white dwarf',
  },
];

export const STRATEGIES = [
  { id: 'naive', label: 'Fixed-size', detail: `${NAIVE_WORDS} words, no overlap` },
  { id: 'semantic', label: 'Semantic + overlap', detail: `sentence-aware, ≤ ${SEMANTIC_MAX_WORDS} words, ${OVERLAP_SENTENCES}-sentence overlap` },
];

export const CHUNKS = { naive: naiveChunks(), semantic: semanticChunks() };

export const VERDICTS = {
  full: 'contains the whole answer',
  partial: 'holds only part of the answer: it was cut at a chunk boundary',
  miss: 'does not contain the answer',
};

// Walkthrough, in ms of demo time. Each stage reveals one more layer.
export const STAGES = [
  { id: 'paragraph', at: 0, message: 'One paragraph from the astrophysics corpus, about to be indexed two ways.' },
  { id: 'chunked', at: 1400, message: 'Both splitters have run. Fixed-size windows cut straight through sentences; semantic chunks end on sentence boundaries and repeat one sentence of overlap.' },
  { id: 'query', at: 3000, message: null }, // filled with the query text
  { id: 'scored', at: 4400, message: 'Every chunk is scored against the query (simulated similarity).' },
  { id: 'retrieved', at: 5800, message: null }, // filled with the verdicts
];
export const STAGE_INDEX = Object.fromEntries(STAGES.map((stage, i) => [stage.id, i]));

export function planRun(queryId = QUERIES[0].id) {
  const query = QUERIES.find((q) => q.id === queryId) ?? QUERIES[0];
  const results = {
    naive: retrieve(CHUNKS.naive, query),
    semantic: retrieve(CHUNKS.semantic, query),
  };
  return { query, results, duration: STAGES[STAGES.length - 1].at + 1600 };
}

function verdictSentence(plan) {
  const { naive, semantic } = plan.results;
  const part = (label, r) => `${label} retrieved chunk ${r.chunkId}, which ${VERDICTS[r.coverage]}`;
  return `${part('Fixed-size', naive)}. ${part('Semantic', semantic)}.`;
}

/** Everything the demo shows at demo time t (ms). */
export function stateAt(plan, t) {
  let index = 0;
  STAGES.forEach((stage, i) => { if (stage.at <= t) index = i; });
  const stage = STAGES[index];
  let status = stage.message;
  if (stage.id === 'query') status = `Query: “${plan.query.text}”`;
  if (stage.id === 'retrieved') status = verdictSentence(plan);
  return { stage: stage.id, stageIndex: index, status, done: t >= plan.duration };
}

export function nextEventTime(plan, t) {
  const next = STAGES.find((stage) => stage.at > t);
  return next ? next.at : plan.duration;
}
