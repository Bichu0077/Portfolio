/*
 * Intro sweep for the image-compare demos: the divider glides to show mostly
 * "before", then mostly "after", then settles in the middle. Pure functions;
 * playback (or "Next step") only moves t. Once the visitor drags, the sweep
 * is over and their position wins.
 */

export const KEYFRAMES = [
  { at: 0, position: 50, stage: 'start' },
  { at: 1400, position: 85, stage: 'before' },
  { at: 3000, position: 15, stage: 'after' },
  { at: 4400, position: 50, stage: 'settle' },
];
export const SWEEP_MS = KEYFRAMES[KEYFRAMES.length - 1].at;

const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/** Divider position (0–100) and the latest keyframe reached at time t (ms). */
export function sweepAt(t) {
  const time = Math.min(SWEEP_MS, Math.max(0, t));
  let i = 0;
  while (i < KEYFRAMES.length - 1 && KEYFRAMES[i + 1].at <= time) i += 1;
  const from = KEYFRAMES[i];
  const to = KEYFRAMES[Math.min(i + 1, KEYFRAMES.length - 1)];
  const span = to.at - from.at;
  const f = span > 0 ? easeInOut((time - from.at) / span) : 0;
  return { position: from.position + (to.position - from.position) * f, stage: from.stage };
}

export function nextKeyframeTime(t) {
  const next = KEYFRAMES.find((k) => k.at > t);
  return next ? next.at : SWEEP_MS;
}
