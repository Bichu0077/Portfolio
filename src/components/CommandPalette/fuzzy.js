// Small fuzzy matcher for the command palette. Higher is better; null = no match.
// A contiguous substring beats a scattered subsequence; matches at word starts
// and runs of consecutive characters score extra; shorter texts win ties.

const WORD_START = /[\s\-_/.(·]/;
// Every contiguous-substring score is at least this; subsequence scores stay below it.
const SUBSTRING = 50;

export function fuzzyScore(query, text) {
  const q = query.toLowerCase().replace(/\s+/g, ' ').trim();
  const t = text.toLowerCase();
  if (!q) return 0;

  const index = t.indexOf(q);
  if (index >= 0) {
    const atWord = index === 0 || WORD_START.test(t[index - 1]);
    return 100 + (atWord ? 20 : 0) - index * 0.5 - t.length * 0.01;
  }

  let score = 0;
  let from = 0;
  let previous = -2;
  for (const ch of q.replace(/ /g, '')) {
    const found = t.indexOf(ch, from);
    if (found < 0) return null;
    score += 1;
    if (found === previous + 1) score += 3;
    if (found === 0 || WORD_START.test(t[found - 1])) score += 2;
    previous = found;
    from = found + 1;
  }
  return score - t.length * 0.01;
}

/** Commands matching `query`, best first; the original order breaks ties (and is kept for an empty query). */
export function searchCommands(commands, query) {
  if (!query.trim()) return commands;
  return commands
    .map((command, order) => {
      const label = fuzzyScore(query, command.label);
      // Keywords (often long, like a project summary) count only as substrings;
      // scattered-letter matches in them are mostly noise.
      const keywords = (command.keywords ?? []).map((k) => fuzzyScore(query, k)).filter((s) => s !== null && s >= SUBSTRING);
      // Label matches outrank keyword-only matches.
      const best = Math.max(label === null ? -Infinity : label + 10, ...keywords);
      return { command, order, score: best };
    })
    .filter((entry) => entry.score > -Infinity)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((entry) => entry.command);
}
