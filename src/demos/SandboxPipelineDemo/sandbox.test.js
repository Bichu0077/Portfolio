import { LIMITS, TESTS, nextEventTime, planRun, stateAt } from './sandbox';

const end = (presetId) => {
  const plan = planRun(presetId);
  return { plan, state: stateAt(plan, plan.duration) };
};

test('accepted passes every test and ends AC with the container cleanly stopped', () => {
  const { state } = end('accepted');
  expect(state.verdict).toBe('AC');
  expect(state.tests.map((t) => t.status)).toEqual(TESTS.map(() => 'pass'));
  expect(state.tests.every((t) => t.ms > 0)).toBe(true);
  expect(state.stages).toEqual({ submit: 'done', queue: 'done', container: 'done', run: 'done', stream: 'done', verdict: 'done' });
  expect(state.hint).toBeNull();
  expect(state.gauges.cpu).toBe(0);
});

test('wrong answer passes tests 1-3, fails test 4, skips the rest, then shows a hint', () => {
  const { plan, state } = end('wrong');
  expect(state.verdict).toBe('WA');
  expect(state.tests.map((t) => t.status)).toEqual(['pass', 'pass', 'pass', 'fail', 'skipped', 'skipped']);
  expect(state.stages.run).toBe('failed');
  expect(state.hint).toMatch(/negative/);

  // The hint arrives after the failure, not with it.
  const verdictAt = plan.events.find((e) => e.type === 'verdict').at;
  const hintAt = plan.events.find((e) => e.type === 'hint').at;
  expect(hintAt).toBeGreaterThan(verdictAt);
  expect(stateAt(plan, verdictAt).hint).toBeNull();
});

test('infinite loop pins the CPU, runs into the 2 s limit and ends in TLE with the container killed', () => {
  const { plan, state } = end('infinite');
  const pinnedAt = plan.events.find((e) => e.type === 'cpu.pinned').at;
  const verdictAt = plan.events.find((e) => e.type === 'verdict').at;

  const pinned = stateAt(plan, pinnedAt);
  expect(pinned.gauges.cpu).toBe(100);
  expect(pinned.tests[2].status).toBe('running');
  expect(pinned.gauges.elapsedMs).toBeLessThan(LIMITS.timeMs);

  // Elapsed climbs to exactly the limit at the verdict.
  expect(stateAt(plan, verdictAt - 1).gauges.elapsedMs).toBeLessThan(LIMITS.timeMs);
  expect(stateAt(plan, verdictAt).gauges.elapsedMs).toBe(LIMITS.timeMs);

  expect(state.verdict).toBe('TLE');
  expect(state.tests.map((t) => t.status)).toEqual(['pass', 'pass', 'tle', 'skipped', 'skipped', 'skipped']);
  expect(state.stages.container).toBe('failed');
  expect(state.status).toMatch(/TLE — container terminated/);
  expect(state.frames.map((f) => f.frame).join('\n')).toMatch(/"signal":"SIGKILL"/);
  expect(state.gauges.cpu).toBe(0);
});

test('t = 0 is "not submitted yet" and stepping visits every event', () => {
  const plan = planRun('infinite');
  const start = stateAt(plan, 0);
  expect(start.stages.submit).toBe('pending');
  expect(start.frames).toEqual([]);

  const visited = [];
  for (let t = 0, i = 0; t < plan.duration && i < 50; t = nextEventTime(plan, t), i += 1) visited.push(t);
  expect(visited.slice(1)).toEqual(plan.events.map((e) => e.at));
});
