import React, { useEffect, useId, useRef, useState } from 'react';
import { FiPause, FiPlay, FiRotateCcw, FiSkipForward } from 'react-icons/fi';
import { useOnScreen } from '../../hooks/useOnScreen';
import { usePageVisible } from '../../hooks/usePageVisible';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import styles from './DemoFrame.module.css';

const MAX_FRAME_MS = 100; // a stalled frame (tab switch, jank) never jumps the sim far

export const clampFrame = (dt) => Math.min(MAX_FRAME_MS, Math.max(0, dt));

/**
 * Shared shell for every interactive demo (spec 7.6): title, "simulated" badge,
 * controls, settings, and a live status line for screen readers.
 *
 * Playback lives here; the demo owns its simulation and exposes:
 *   onTick(dtMs)  advance simulated time (called every frame while playing)
 *   onStep()      jump to the next discrete state
 *   onReplay()    start a fresh run
 *   done          the run has finished
 *   status        one sentence describing the latest state (announced politely)
 *   run           identity of the current run (e.g. its plan). A new value, such
 *                 as after a settings change, restarts playback like Replay
 *
 * It autoplays while on screen and pauses when scrolled away or the tab is
 * hidden. `data-playing` on the frame lets demo CSS pause its own animations
 * whenever the loop isn't running. Under reduced
 * motion it never animates: "Next step" walks through the same states.
 * DemoSlot only mounts demos once they scroll into view, so autoplay starts there.
 */
function DemoFrame({ title, description, status, meta, done, run, onTick, onStep, onReplay, settings, children }) {
  const titleId = useId();
  const ref = useRef(null);
  const reducedMotion = useReducedMotion();
  const onScreen = useOnScreen(ref);
  const pageVisible = usePageVisible();
  const [playing, setPlaying] = useState(!reducedMotion);

  // The parent recreates onTick every render; the loop always calls the latest.
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  useEffect(() => {
    if (reducedMotion || done) setPlaying(false);
  }, [reducedMotion, done]);

  // A fresh run (settings changed) plays from the start, even if the last one
  // had finished or was paused; otherwise the demo sits at t = 0 looking stuck.
  const runRef = useRef(run);
  useEffect(() => {
    if (runRef.current === run) return;
    runRef.current = run;
    setPlaying(!reducedMotion);
  }, [run, reducedMotion]);

  // The one and only loop. It exists only while every condition holds; any
  // change tears it down before a new one can start, so loops never stack.
  const running = playing && onScreen && pageVisible && !reducedMotion && !done;
  useEffect(() => {
    if (!running) return undefined;
    let raf = 0;
    let last = performance.now();
    const loop = (now) => {
      // rAF stamps are the frame's start time, which can precede `last`: clamp
      // below at 0 as well as above, so time never runs backwards or jumps.
      onTickRef.current(clampFrame(now - last));
      last = now;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const replay = () => {
    onReplay();
    setPlaying(!reducedMotion);
  };

  const step = () => {
    setPlaying(false);
    onStep();
  };

  return (
    <figure ref={ref} className={styles.frame} aria-labelledby={titleId} data-playing={running}>
      <div className={styles.header}>
        <h3 id={titleId} className={styles.title}>{title}</h3>
        <span className={styles.badge}>interactive explainer — simulated</span>
      </div>
      {description && <p className={styles.description}>{description}</p>}

      <div className={styles.controls} role="group" aria-label={`${title} playback`}>
        {!reducedMotion && (
          <button type="button" className={styles.button} onClick={() => setPlaying((p) => !p)} disabled={done}>
            {playing ? <FiPause aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
            {playing ? 'Pause' : 'Play'}
          </button>
        )}
        <button type="button" className={styles.button} onClick={step} disabled={done}>
          <FiSkipForward aria-hidden="true" /> {reducedMotion ? 'Next step' : 'Step'}
        </button>
        <button type="button" className={styles.button} onClick={replay}>
          <FiRotateCcw aria-hidden="true" /> Replay
        </button>
        {meta && <span className={styles.meta} aria-hidden="true">{meta}</span>}
      </div>

      {settings && <div className={styles.settings}>{settings}</div>}

      <div className={styles.stage}>{children}</div>

      <p className={styles.status} role="status">
        {reducedMotion && !done && <span className={styles.stepHint}>Step mode · </span>}
        {status}
      </p>
    </figure>
  );
}

export default DemoFrame;
