import { nextEventTime, planRun, stateAt } from './slotRace';

// Deterministic stand-in for Math.random: returns the given values in order.
const sequence = (...values) => {
  let i = 0;
  return () => values[i++ % values.length];
};
// planRun draws: [0] who clicks first (< 0.5 → A), [1] payment completes (< 0.5), [2] when.
const A_FIRST_PAYS = sequence(0.1, 0.1, 0.5);
const B_FIRST_ABANDONS = sequence(0.9, 0.9);

const find = (plan, type, user) => plan.events.find((e) => e.type === type && (!user || e.user === user));

describe('without holds', () => {
  test('both users see the slot free, both pay, and it ends in a double booking', () => {
    const plan = planRun({ holds: false, ttl: 15, random: A_FIRST_PAYS });
    const end = stateAt(plan, plan.duration);

    expect(plan.events.filter((e) => e.type === 'availability.checked').map((e) => e.user)).toEqual(['A', 'B']);
    expect(end.slot.state).toBe('double');
    expect(end.slot.bookings).toEqual(['A', 'B']);
    expect(end.users.A.phase).toBe('double');
    expect(end.users.B.phase).toBe('double');
    expect(end.log.map((e) => e.type)).toContain('conflict.double_booking');
    expect(end.done).toBe(true);
  });
});

describe('with holds', () => {
  test('rejects the second user while the first user holds the slot', () => {
    const plan = planRun({ holds: true, ttl: 15, random: A_FIRST_PAYS });
    const hold = find(plan, 'hold.created', 'A');
    const rejected = find(plan, 'hold.rejected', 'B');

    expect(rejected.at).toBeGreaterThan(hold.at);
    expect(rejected.at).toBeLessThan(hold.expiresAt);

    const atRejection = stateAt(plan, rejected.at);
    expect(atRejection.slot).toMatchObject({ state: 'held', holder: 'A' });
    expect(atRejection.users.B).toMatchObject({ phase: 'rejected', note: 'rejected: held by A' });
    expect(atRejection.ttlLeft).toBeCloseTo(15 - (rejected.at - hold.at), 5);
  });

  test('if the holder pays, they get the only booking', () => {
    const plan = planRun({ holds: true, ttl: 15, random: A_FIRST_PAYS });
    const end = stateAt(plan, plan.duration);
    expect(plan.paid).toBe(true);
    expect(end.slot).toMatchObject({ state: 'booked', bookings: ['A'] });
    expect(end.users.B.phase).toBe('lost');
  });

  test('if the hold expires unpaid, the slot frees up and the other user books it', () => {
    const plan = planRun({ holds: true, ttl: 10, random: B_FIRST_ABANDONS });
    expect(plan.first).toBe('B');
    const expired = find(plan, 'hold.expired', 'B');
    expect(expired.at).toBe(11); // created at 1s + 10s TTL

    expect(stateAt(plan, expired.at).slot.state).toBe('free');
    const end = stateAt(plan, plan.duration);
    expect(end.slot).toMatchObject({ state: 'booked', bookings: ['A'] });
  });

  test('the TTL setting moves the expiry and scales the run to about 10 s of wall time', () => {
    const short = planRun({ holds: true, ttl: 5, random: B_FIRST_ABANDONS });
    const long = planRun({ holds: true, ttl: 30, random: B_FIRST_ABANDONS });
    expect(find(short, 'hold.expired').at).toBe(6);
    expect(find(long, 'hold.expired').at).toBe(31);
    expect(short.duration / short.timescale).toBeCloseTo(10);
    expect(long.duration / long.timescale).toBeCloseTo(10);
  });
});

test('stepping visits every event in order and ends at the run duration', () => {
  const plan = planRun({ holds: true, ttl: 15, random: A_FIRST_PAYS });
  const visited = [];
  for (let t = 0; t < plan.duration; t = nextEventTime(plan, t)) visited.push(t);
  expect(visited.slice(1)).toEqual(plan.events.map((e) => e.at));
});
