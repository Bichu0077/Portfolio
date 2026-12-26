/*
 * Slot race simulation for the TurfTrack demo. Pure functions, no React:
 *   planRun(options) scripts a whole run up front (who clicks first, whether the
 *     payment completes) as a list of timed events, in simulated seconds.
 *   stateAt(plan, t) derives everything the demo shows at simulated time t.
 * Playback only moves t, so stepping, replaying and testing need no timers.
 */

export const USERS = ['A', 'B'];
export const TARGET = '18:00';
export const TTL_RANGE = { min: 5, max: 30, default: 15 };

// Wall-clock length of a run; simulated time is scaled to fit it.
export const RUN_SECONDS = 10;

export const SLOTS = [
  { id: '16:00', label: '4–5 PM', booked: true, edge: true },
  { id: '17:00', label: '5–6 PM', booked: false },
  { id: TARGET, label: '6–7 PM', booked: false },
  { id: '19:00', label: '7–8 PM', booked: false },
  { id: '20:00', label: '8–9 PM', booked: true, edge: true },
];

const round = (n) => Math.round(n * 10) / 10;
const other = (user) => (user === 'A' ? 'B' : 'A');

/** Formats simulated seconds as 00:12.3 for the event log. */
export const clock = (t) => {
  const s = Math.max(0, t);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;
};

/**
 * @param {{ holds: boolean, ttl: number, random?: () => number }} options
 * Each event: { at, type, user?, message, server?, client? }. `message` is the
 * human sentence for the status line; `server` is the log line (client-only
 * events have none and stay out of the log).
 */
export function planRun({ holds, ttl, random = Math.random }) {
  const first = random() < 0.5 ? 'A' : 'B';
  const second = other(first);
  const events = [];
  const add = (at, event) => events.push({ at: round(at), ...event });
  let duration;
  let paid = true;

  if (holds) {
    const expiresAt = 1 + ttl;
    add(1, {
      type: 'hold.created', user: first, expiresAt,
      message: `${first} clicked Book first, so the server put a ${ttl}s hold on 6–7 PM for ${first}.`,
      server: `POST /holds  user=${first} slot=${TARGET} → 201 held, ttl=${ttl}s`,
    });
    add(1.8, {
      type: 'hold.rejected', user: second, holder: first,
      message: `${second} tried to book 6–7 PM and was turned away: ${first} is holding it.`,
      server: `POST /holds  user=${second} slot=${TARGET} → 409 held by ${first} (${round(ttl - 0.8)}s left)`,
    });

    paid = random() < 0.5;
    if (paid) {
      const payAt = 1 + ttl * (0.35 + random() * 0.3);
      add(payAt, {
        type: 'payment.verified', user: first,
        message: `${first} paid. The server checked the payment signature (HMAC-SHA256) before trusting it.`,
        server: `POST /payments/verify  user=${first} → 200 signature ok`,
      });
      add(payAt + 0.4, {
        type: 'booking.confirmed', user: first,
        message: `${first}'s hold became a confirmed booking. ${second} sees the slot as taken.`,
        server: `hold ${first}:${TARGET} → booking confirmed`,
      });
      duration = payAt + 2;
    } else {
      add(1 + ttl * 0.3, {
        type: 'checkout.abandoned', user: first, client: true,
        message: `${first} closed the payment window without paying. The hold is still counting down.`,
      });
      add(expiresAt, {
        type: 'hold.expired', user: first,
        message: `${first}'s hold expired after ${ttl}s, so 6–7 PM is free again.`,
        server: `hold ${first}:${TARGET} expired (ttl ${ttl}s) → slot free`,
      });
      add(expiresAt + 1, {
        type: 'hold.created', user: second, expiresAt: expiresAt + 1 + ttl,
        message: `${second} tried again and got the hold this time.`,
        server: `POST /holds  user=${second} slot=${TARGET} → 201 held, ttl=${ttl}s`,
      });
      add(expiresAt + 2.6, {
        type: 'payment.verified', user: second,
        message: `${second} paid and the signature checked out.`,
        server: `POST /payments/verify  user=${second} → 200 signature ok`,
      });
      add(expiresAt + 3, {
        type: 'booking.confirmed', user: second,
        message: `6–7 PM is confirmed for ${second}. One slot, one booking.`,
        server: `hold ${second}:${TARGET} → booking confirmed`,
      });
      duration = expiresAt + 4.5;
    }
  } else {
    add(1, {
      type: 'availability.checked', user: first,
      message: `${first} clicked Book. Without holds the server only checks that 6–7 PM is free, and it is.`,
      server: `GET /slots/${TARGET}  user=${first} → 200 free`,
    });
    add(1.6, {
      type: 'availability.checked', user: second,
      message: `${second} clicked Book a moment later. Nothing reserved the slot, so it still looks free.`,
      server: `GET /slots/${TARGET}  user=${second} → 200 free`,
    });
    add(3.6, {
      type: 'payment.verified', user: first,
      message: `${first}'s payment went through.`,
      server: `POST /payments/verify  user=${first} → 200 signature ok`,
    });
    add(3.8, {
      type: 'booking.created', user: first,
      message: `${first} has a booking for 6–7 PM.`,
      server: `POST /bookings  user=${first} slot=${TARGET} → 201 created`,
    });
    add(4.4, {
      type: 'payment.verified', user: second,
      message: `${second}'s payment went through too.`,
      server: `POST /payments/verify  user=${second} → 200 signature ok`,
    });
    add(4.6, {
      type: 'booking.created', user: second,
      message: `${second} also has a booking for 6–7 PM.`,
      server: `POST /bookings  user=${second} slot=${TARGET} → 201 created`,
    });
    add(4.8, {
      type: 'conflict.double_booking', users: [first, second],
      message: `Double booking: ${first} and ${second} both paid for 6–7 PM.`,
      server: `!! 2 bookings for slot ${TARGET} (${first}, ${second})`,
    });
    duration = 6.5;
  }

  return { holds, ttl, first, second, paid, events, duration, timescale: duration / RUN_SECONDS };
}

const INITIAL_NOTE = 'sees 6–7 PM as free';

/** Everything the demo renders at simulated time t. */
export function stateAt(plan, t) {
  const past = plan.events.filter((event) => event.at <= t);
  const slot = { state: 'free', holder: null, expiresAt: null, bookings: [] };
  const users = Object.fromEntries(USERS.map((user) => [user, { phase: 'viewing', note: INITIAL_NOTE }]));

  past.forEach((event) => {
    const { user } = event;
    switch (event.type) {
      case 'hold.created':
        Object.assign(slot, { state: 'held', holder: user, expiresAt: event.expiresAt });
        users[user] = { phase: 'holding', note: 'holding the slot, paying…' };
        break;
      case 'hold.rejected':
        users[user] = { phase: 'rejected', note: `rejected: held by ${event.holder}` };
        break;
      case 'checkout.abandoned':
        users[user] = { phase: 'abandoned', note: 'closed checkout without paying' };
        break;
      case 'hold.expired':
        Object.assign(slot, { state: 'free', holder: null, expiresAt: null });
        users[user] = { phase: 'expired', note: 'hold expired' };
        break;
      case 'availability.checked':
        users[user] = { phase: 'paying', note: 'saw it free, paying…' };
        break;
      case 'payment.verified':
        users[user] = { ...users[user], note: 'payment verified' };
        break;
      case 'booking.confirmed':
      case 'booking.created':
        slot.bookings.push(user);
        Object.assign(slot, { state: 'booked', holder: null, expiresAt: null });
        users[user] = { phase: 'confirmed', note: 'booked 6–7 PM' };
        if (event.type === 'booking.confirmed' && users[other(user)].phase !== 'expired') {
          users[other(user)] = { phase: 'lost', note: 'slot taken' };
        }
        break;
      case 'conflict.double_booking':
        slot.state = 'double';
        event.users.forEach((u) => { users[u] = { phase: 'double', note: 'double-booked' }; });
        break;
      default:
        break;
    }
  });

  const last = past[past.length - 1];
  return {
    t,
    slot,
    users,
    ttlLeft: slot.state === 'held' ? Math.max(0, slot.expiresAt - t) : null,
    log: past.filter((event) => !event.client),
    status: last ? last.message : 'Two users are about to book the same 6–7 PM slot.',
    done: t >= plan.duration,
  };
}

/** Simulated time of the next state change after t (or the end of the run). */
export function nextEventTime(plan, t) {
  const next = plan.events.find((event) => event.at > t);
  return next ? next.at : plan.duration;
}
