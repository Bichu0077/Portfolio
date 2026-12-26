import React, { useId, useMemo, useState } from 'react';
import DetectionBox from '../../components/DetectionBox/DetectionBox';
import DemoFrame from '../DemoFrame/DemoFrame';
import { SLOTS, TARGET, TTL_RANGE, USERS, clock, nextEventTime, planRun, stateAt } from './slotRace';
import styles from './SlotRaceDemo.module.css';

// Log line colour: exact event type first, then its family (before the dot).
const LOG_TONES = {
  'hold.rejected': styles.logAlert,
  hold: styles.logHold,
  payment: styles.logOk,
  booking: styles.logOk,
  conflict: styles.logAlert,
};
const logTone = (type) => LOG_TONES[type] ?? LOG_TONES[type.split('.')[0]];

function slotText(slot, ttlLeft) {
  switch (slot.state) {
    case 'held': return { state: `held · ${slot.holder}`, detail: `${ttlLeft.toFixed(1)}s left` };
    case 'booked': return { state: `booked · ${slot.bookings.join(' + ')}`, detail: 'confirmed' };
    case 'double': return { state: `${slot.bookings.join(' + ')}`, detail: 'double booked' };
    default: return { state: 'free', detail: '' };
  }
}

/** TurfTrack: why tentative holds with a TTL stop two users booking the same slot. */
function SlotRaceDemo({ random = Math.random }) {
  const ids = { holds: useId(), ttl: useId() };
  const [settings, setSettings] = useState({ holds: true, ttl: TTL_RANGE.default });
  const [plan, setPlan] = useState(() => planRun({ ...settings, random }));
  const [t, setT] = useState(0);
  const view = useMemo(() => stateAt(plan, t), [plan, t]);

  const restart = (next = settings) => {
    setPlan(planRun({ ...next, random }));
    setT(0);
  };

  const change = (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    restart(next);
  };

  const { slot, users, ttlLeft, log } = view;
  const contested = slotText(slot, ttlLeft);

  return (
    <DemoFrame
      title="Slot race"
      description="Two users try to book the same 6–7 PM slot within a second of each other. Toggle holds off to see the bug they prevent."
      status={view.status}
      done={view.done}
      run={plan}
      meta={`t = ${t.toFixed(1)}s · ×${plan.timescale.toFixed(1)}`}
      onTick={(dt) => setT((prev) => Math.min(plan.duration, prev + (dt / 1000) * plan.timescale))}
      onStep={() => setT((prev) => nextEventTime(plan, prev))}
      onReplay={() => restart()}
      settings={(
        <>
          <label className={styles.toggle} htmlFor={ids.holds}>
            <input
              id={ids.holds}
              type="checkbox"
              role="switch"
              checked={settings.holds}
              onChange={(event) => change({ holds: event.target.checked })}
            />
            Tentative holds
          </label>
          <label className={styles.range} htmlFor={ids.ttl}>
            Hold TTL
            <input
              id={ids.ttl}
              type="range"
              min={TTL_RANGE.min}
              max={TTL_RANGE.max}
              step={1}
              value={settings.ttl}
              disabled={!settings.holds}
              aria-valuetext={`${settings.ttl} seconds`}
              onChange={(event) => change({ ttl: Number(event.target.value) })}
            />
            <output htmlFor={ids.ttl} className={styles.rangeValue} aria-hidden="true">{settings.ttl}s</output>
          </label>
        </>
      )}
    >
      <ul className={styles.users} aria-label="Users">
        {USERS.map((user) => (
          <li key={user} className={`${styles.user} ${styles[users[user].phase]}`}>
            <span className={styles.avatar} aria-hidden="true">{user}</span>
            <span>
              <span className={styles.userName}>User {user}</span>
              <span className={styles.userNote}>{users[user].note}</span>
            </span>
          </li>
        ))}
      </ul>

      <ul className={styles.slots} aria-label="Pitch 2, today">
        {SLOTS.map((s) => {
          if (s.id !== TARGET) {
            return (
              <li key={s.id} className={`${styles.slot} ${s.edge ? styles.edge : ''}`}>
                <span className={styles.slotTime}>{s.label}</span>
                <span className={styles.slotState}>{s.booked ? 'booked' : 'free'}</span>
              </li>
            );
          }
          return (
            <li key={s.id} className={`${styles.slot} ${styles.target} ${styles[slot.state]}`}>
              <span className={styles.slotTime}>{s.label}</span>
              <span className={styles.slotState}>{contested.state}</span>
              <span className={styles.slotDetail}>{contested.detail}</span>
              {slot.state === 'held' && (
                <span className={styles.ttlBar} aria-hidden="true">
                  <span style={{ width: `${(ttlLeft / plan.ttl) * 100}%` }} />
                </span>
              )}
              <DetectionBox label={slot.state === 'double' ? 'conflict' : 'contested'} offset={6} />
            </li>
          );
        })}
      </ul>

      {slot.state === 'double' && (
        <p className={styles.conflict}>
          <strong>Double booking.</strong> Nothing reserved the slot between checking it and paying,
          so both payments succeeded. Two teams now expect the same pitch at 6 PM, and one of them
          needs a refund and an apology.
        </p>
      )}

      <div className={styles.logWrap}>
        <p className={styles.logTitle}>server log</p>
        <ol className={styles.log} aria-label="Server event log">
          {log.length === 0 && <li className={styles.logEmpty}>waiting for requests…</li>}
          {log.map((event) => (
            <li key={`${event.at}-${event.type}-${event.user ?? ''}`} className={logTone(event.type)}>
              <span className={styles.logTime}>[{clock(event.at)}]</span> {event.server}
            </li>
          ))}
        </ol>
      </div>
    </DemoFrame>
  );
}

export default SlotRaceDemo;
