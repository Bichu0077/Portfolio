/*
 * Sandbox pipeline simulation for the CodeLens demo. Pure functions, no React.
 *
 * Nothing here executes code. The "solutions" are display strings, and every
 * outcome (including the infinite loop) is a scripted timeline of events in
 * simulated milliseconds:
 *   planRun(presetId) scripts the run as timed events with WebSocket frames.
 *   stateAt(plan, t)  derives stages, test results, gauges and verdict at t.
 */

export const LIMITS = { cpus: 1, memoryMb: 256, timeMs: 2000 };

export const STAGES = [
  { id: 'submit', label: 'Submit' },
  { id: 'queue', label: 'Queue' },
  { id: 'container', label: 'Container' },
  { id: 'run', label: 'Run tests' },
  { id: 'stream', label: 'Stream results' },
  { id: 'verdict', label: 'Verdict' },
];

// Two Sum: return the indices of the two numbers that add up to target.
// Chosen so each preset's bug bites exactly where its label says.
export const TESTS = [
  { n: 1, input: 'nums=[3,3] target=6', expected: '[0, 1]' },
  { n: 2, input: 'nums=[2,7,11,15] target=9', expected: '[0, 1]' },
  { n: 3, input: 'nums=[3,2,4] target=6', expected: '[1, 2]' },
  { n: 4, input: 'nums=[-1,-2,-3,-4,-5] target=-8', expected: '[2, 4]' },
  { n: 5, input: 'nums=[1,5,3,7] target=10', expected: '[2, 3]' },
  { n: 6, input: 'nums=[4,6,1,9] target=7', expected: '[1, 2]' },
];

const RUNTIMES_MS = [4, 3, 5, 6, 4, 5];

export const PRESETS = [
  {
    id: 'accepted',
    label: 'Accepted',
    code: [
      'def two_sum(nums, target):',
      '    seen = {}',
      '    for i, n in enumerate(nums):',
      '        if target - n in seen:',
      '            return [seen[target - n], i]',
      '        seen[n] = i',
      '    return []',
    ],
    bugLine: null,
  },
  {
    id: 'wrong',
    label: 'Wrong answer on test 4',
    code: [
      'def two_sum(nums, target):',
      '    seen = {}',
      '    for i, n in enumerate(nums):',
      '        need = target - n',
      '        if need > 0 and need in seen:',
      '            return [seen[need], i]',
      '        seen[n] = i',
      '    return []',
    ],
    bugLine: 4,
    failsOn: 4,
    got: '[]',
    hint: 'The need > 0 check assumes positive numbers. Test 4 is all negative, so the complement -3 is never looked up. Drop that check.',
  },
  {
    id: 'infinite',
    label: 'Infinite loop',
    code: [
      'def two_sum(nums, target):',
      '    for i in range(len(nums)):',
      '        j = i + 1',
      '        while j < len(nums):',
      '            if nums[i] + nums[j] == target:',
      '                return [i, j]',
      '            # j is never incremented',
      '    return []',
    ],
    bugLine: 6,
    hangsOn: 3,
  },
];

// Simulated timeline (ms). t = 0 is "not submitted yet".
const T = { queued: 300, container: 1100, running: 1600, perTest: 600 };

/** Scripts a whole run for a preset as timed events. */
export function planRun(presetId) {
  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const events = [];
  const add = (at, event) => events.push({ at, ...event });

  add(T.queued, {
    type: 'queued',
    message: 'Submitted. The job is queued for a free sandbox.',
    frame: '← {"type":"queued","position":1}',
  });
  add(T.container, {
    type: 'container.started',
    message: `A fresh container started: ${LIMITS.cpus} CPU, ${LIMITS.memoryMb} MB, ${LIMITS.timeMs / 1000} s limit.`,
    frame: `← {"type":"container","cpus":${LIMITS.cpus},"memMb":${LIMITS.memoryMb},"timeoutMs":${LIMITS.timeMs}}`,
  });
  add(T.running, {
    type: 'running',
    message: `Running ${TESTS.length} tests inside the container.`,
    frame: '← {"type":"running"}',
  });

  const lastTest = preset.failsOn ?? (preset.hangsOn ? preset.hangsOn - 1 : TESTS.length);
  for (let k = 1; k <= lastTest; k += 1) {
    const failed = k === preset.failsOn;
    add(T.running + T.perTest * k, {
      type: 'result', test: k, status: failed ? 'fail' : 'pass', ms: RUNTIMES_MS[k - 1],
      message: failed
        ? `Test ${k} failed: expected ${TESTS[k - 1].expected}, got ${preset.got}.`
        : `Test ${k} passed in ${RUNTIMES_MS[k - 1]} ms.`,
      frame: `← {"type":"result","test":${k},"status":"${failed ? 'fail' : 'pass'}","ms":${RUNTIMES_MS[k - 1]}}`,
    });
  }

  let duration;
  if (preset.hangsOn) {
    const hangStart = T.running + T.perTest * (preset.hangsOn - 1);
    const usedMs = RUNTIMES_MS.slice(0, preset.hangsOn - 1).reduce((a, b) => a + b, 0);
    const tleAt = hangStart + (LIMITS.timeMs - usedMs);
    add(hangStart + 300, {
      type: 'cpu.pinned', test: preset.hangsOn,
      message: `Test ${preset.hangsOn} isn't returning. CPU is pinned at 100%.`,
      frame: '← {"type":"metrics","cpu":100}',
    });
    add(tleAt, {
      type: 'verdict', verdict: 'TLE', test: preset.hangsOn,
      message: 'TLE — container terminated. The 2 s limit was hit, so the sandbox was killed.',
      frame: `← {"type":"verdict","status":"TLE","test":${preset.hangsOn}}`,
    });
    add(tleAt + 150, {
      type: 'container.killed',
      message: 'TLE — container terminated. The sandbox was killed with SIGKILL and cleaned up.',
      frame: '← {"type":"container","event":"killed","signal":"SIGKILL"}',
    });
    duration = tleAt + 1000;
  } else if (preset.failsOn) {
    const failAt = T.running + T.perTest * preset.failsOn;
    add(failAt + 200, {
      type: 'verdict', verdict: 'WA', test: preset.failsOn,
      message: `Wrong answer on test ${preset.failsOn}. The remaining tests were skipped.`,
      frame: `← {"type":"verdict","status":"WA","test":${preset.failsOn}}`,
    });
    add(failAt + 1200, {
      type: 'hint', hint: preset.hint,
      message: `Hint: ${preset.hint}`,
      frame: `← {"type":"hint","source":"ai","test":${preset.failsOn}}`,
    });
    duration = failAt + 2200;
  } else {
    const doneAt = T.running + T.perTest * TESTS.length;
    add(doneAt + 200, {
      type: 'verdict', verdict: 'AC',
      message: `Accepted. All ${TESTS.length} tests passed.`,
      frame: `← {"type":"verdict","status":"AC","passed":${TESTS.length}}`,
    });
    duration = doneAt + 1200;
  }

  return { preset, events: events.sort((a, b) => a.at - b.at), duration };
}

// Smooth, deterministic "noise" so gauges wobble without randomness.
const wobble = (t, f) => Math.sin(t / f) * 0.5 + Math.sin(t / (f * 0.37)) * 0.5;

/** Everything the demo renders at simulated time t (ms). */
export function stateAt(plan, t) {
  const { preset } = plan;
  const past = plan.events.filter((event) => event.at <= t);
  const has = (type) => past.some((event) => event.type === type);
  const verdictEvent = past.find((event) => event.type === 'verdict');
  const verdict = verdictEvent?.verdict ?? null;
  const results = past.filter((event) => event.type === 'result');

  // Test rows
  const tests = TESTS.map((test) => {
    const result = results.find((r) => r.test === test.n);
    if (result) return { ...test, status: result.status, ms: result.ms };
    if (verdict) {
      if (verdict === 'TLE' && test.n === preset.hangsOn) return { ...test, status: 'tle', ms: null };
      return { ...test, status: 'skipped', ms: null };
    }
    const runningIndex = has('running') ? results.length + 1 : null;
    return { ...test, status: test.n === runningIndex ? 'running' : 'queued', ms: null };
  });

  // Gauges
  const completedMs = results.reduce((sum, r) => sum + r.ms, 0);
  const containerUp = has('container.started') && !has('container.killed') && !verdict;
  let elapsedMs = completedMs;
  let cpu = 0;
  let memoryMb = 0;
  if (preset.hangsOn && results.length === preset.hangsOn - 1 && has('running')) {
    const hangStart = T.running + T.perTest * (preset.hangsOn - 1);
    elapsedMs = Math.min(LIMITS.timeMs, completedMs + Math.max(0, t - hangStart));
  }
  if (containerUp) {
    memoryMb = has('running') ? 11 + 3 * Math.min(1, (t - T.running) / 1500) : 6;
    cpu = has('running') ? 45 + 20 * wobble(t, 90) : 8;
    if (has('cpu.pinned')) cpu = 100;
  } else if (verdict === 'TLE') {
    elapsedMs = LIMITS.timeMs;
  }

  // Pipeline stages: pending | active | done | failed
  const failed = verdict && verdict !== 'AC';
  const stages = {
    submit: has('queued') ? 'done' : 'pending',
    queue: !has('queued') ? 'pending' : has('container.started') ? 'done' : 'active',
    container: !has('container.started') ? 'pending' : verdict === 'TLE' ? 'failed' : has('running') ? 'done' : 'active',
    run: !has('running') ? 'pending' : verdict ? (failed ? 'failed' : 'done') : 'active',
    stream: results.length === 0 && !verdict ? 'pending' : verdict ? 'done' : 'active',
    verdict: !verdict ? 'pending' : failed ? 'failed' : 'done',
  };

  const last = past[past.length - 1];
  return {
    t,
    stages,
    tests,
    gauges: { cpu, memoryMb, elapsedMs },
    verdict,
    hint: past.find((event) => event.type === 'hint')?.hint ?? null,
    frames: has('queued')
      ? [{ at: T.queued, frame: '→ {"op":"subscribe","submission":"s_41c9"}' }, ...past.filter((e) => e.frame)]
      : [],
    status: last ? last.message : 'Pick a submission and run it through the sandbox.',
    done: t >= plan.duration,
  };
}

export function nextEventTime(plan, t) {
  const next = plan.events.find((event) => event.at > t);
  return next ? next.at : plan.duration;
}
