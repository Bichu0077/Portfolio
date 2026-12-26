import React, { useId, useMemo, useState } from 'react';
import DemoFrame from '../DemoFrame/DemoFrame';
import { LIMITS, PRESETS, STAGES, TESTS, nextEventTime, planRun, stateAt } from './sandbox';
import styles from './SandboxPipelineDemo.module.css';

const VERDICT_TEXT = {
  AC: () => `Accepted · ${TESTS.length}/${TESTS.length} passed`,
  WA: (plan) => `Wrong answer on test ${plan.preset.failsOn}`,
  TLE: () => 'TLE — container terminated',
};

const TEST_STATUS = { queued: 'queued', running: 'running…', pass: 'pass', fail: 'fail', tle: 'TLE', skipped: 'skipped' };

function Gauge({ label, value, max, display, alarm }) {
  const percent = Math.min(100, (value / max) * 100);
  return (
    <div className={alarm ? `${styles.gauge} ${styles.alarm}` : styles.gauge}>
      <div className={styles.gaugeHead}>
        <span>{label}</span>
        <span className={styles.gaugeValue}>{display}</span>
      </div>
      <span className={styles.gaugeTrack} aria-hidden="true">
        <span className={styles.gaugeFill} style={{ width: `${percent}%` }} />
      </span>
    </div>
  );
}

/** CodeLens: how an untrusted submission flows through an isolated, limited container. */
function SandboxPipelineDemo() {
  const presetName = useId();
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [plan, setPlan] = useState(() => planRun(PRESETS[0].id));
  const [t, setT] = useState(0);
  const view = useMemo(() => stateAt(plan, t), [plan, t]);

  const restart = (id = presetId) => {
    setPlan(planRun(id));
    setT(0);
  };

  const choose = (id) => {
    setPresetId(id);
    restart(id);
  };

  const { stages, tests, gauges, verdict, hint, frames, status } = view;
  const { preset } = plan;

  return (
    <DemoFrame
      title="Sandbox pipeline"
      description="Pick a submission. It runs in a throwaway container with hard limits, and results stream back test by test. Nothing here executes code: every run is a scripted simulation."
      status={status}
      done={view.done}
      run={plan}
      meta={`t = ${(t / 1000).toFixed(2)}s`}
      onTick={(dt) => setT((prev) => Math.min(plan.duration, prev + dt))}
      onStep={() => setT((prev) => nextEventTime(plan, prev))}
      onReplay={() => restart()}
      settings={(
        <fieldset className={styles.presets}>
          <legend className={styles.presetsLegend}>Submission</legend>
          {PRESETS.map((p) => (
            <label key={p.id} className={styles.preset}>
              <input
                type="radio"
                name={presetName}
                value={p.id}
                checked={presetId === p.id}
                onChange={() => choose(p.id)}
              />
              {p.label}
            </label>
          ))}
        </fieldset>
      )}
    >
      <div className={styles.editor}>
        <p className={styles.editorBar}>
          <span>solution.py</span>
          <span>read-only</span>
        </p>
        {/* Focusable so keyboard users can scroll it when lines overflow on narrow screens. */}
        <pre className={styles.code} tabIndex={0} aria-label={`Submitted solution: ${preset.label}, read-only`}>
          <code>
            {preset.code.map((line, i) => (
              <span key={`${preset.id}-${i}`} className={i === preset.bugLine ? `${styles.line} ${styles.bugLine}` : styles.line}>
                <span className={styles.lineNo} aria-hidden="true">{i + 1}</span>
                {line}
                {'\n'}
              </span>
            ))}
          </code>
        </pre>
      </div>

      <ol className={styles.pipeline} aria-label="Pipeline">
        {STAGES.map((stage) => (
          <li key={stage.id} className={`${styles.stage} ${styles[stages[stage.id]]}`}>
            <span className={styles.stageLabel}>{stage.label}</span>
            <span className={styles.stageState}>{stages[stage.id]}</span>
            {stage.id === 'container' && (
              <span className={styles.limits}>
                {LIMITS.cpus} CPU · {LIMITS.memoryMb} MB · {LIMITS.timeMs / 1000} s
              </span>
            )}
          </li>
        ))}
      </ol>

      <div className={styles.gauges}>
        <Gauge label="CPU" value={gauges.cpu} max={100} display={`${Math.round(gauges.cpu)}%`} alarm={gauges.cpu >= 100} />
        <Gauge
          label="Memory"
          value={gauges.memoryMb}
          max={LIMITS.memoryMb}
          display={`${gauges.memoryMb.toFixed(1)} / ${LIMITS.memoryMb} MB`}
        />
        <Gauge
          label="Elapsed"
          value={gauges.elapsedMs}
          max={LIMITS.timeMs}
          display={`${Math.round(gauges.elapsedMs)} / ${LIMITS.timeMs} ms`}
          alarm={gauges.elapsedMs >= LIMITS.timeMs}
        />
      </div>

      <div className={styles.results}>
        <div>
          <p className={styles.panelTitle}>tests</p>
          <ol className={styles.tests} aria-label="Test results">
            {tests.map((test) => (
              <li key={test.n} className={`${styles.test} ${styles[`test_${test.status}`]}`}>
                <span className={styles.testNo}>#{test.n}</span>
                <span className={styles.testInput}>{test.input}</span>
                <span className={styles.testStatus}>{TEST_STATUS[test.status]}</span>
                <span className={styles.testMs}>{test.ms != null ? `${test.ms} ms` : ''}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className={styles.panelTitle}>ws frames</p>
          <ol className={styles.frames} aria-label="WebSocket frames">
            {frames.length === 0 && <li className={styles.framesEmpty}>not connected</li>}
            {frames.map((f) => {
              // "→ {...}" / "← {...}": direction in its own column so wrapped JSON hangs under itself.
              const [direction, ...payload] = f.frame.split(' ');
              return (
                <li key={`${f.at}-${f.frame}`} className={styles.frame}>
                  <span className={styles.frameDirection}>{direction}</span>
                  <span>{payload.join(' ')}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {verdict && (
        <p className={verdict === 'AC' ? `${styles.verdict} ${styles.verdictOk}` : `${styles.verdict} ${styles.verdictBad}`}>
          {VERDICT_TEXT[verdict](plan)}
        </p>
      )}

      {hint && (
        <div className={styles.hint}>
          <span className={styles.hintChip}>Hint</span>
          <p className={styles.hintText}>{hint}</p>
          <span className={styles.hintSource}>AI hint · simulated</span>
        </div>
      )}
    </DemoFrame>
  );
}

export default SandboxPipelineDemo;
