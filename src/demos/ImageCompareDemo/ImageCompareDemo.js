import React, { useId, useState } from 'react';
import CompareSlider from '../CompareSlider/CompareSlider';
import DemoFrame from '../DemoFrame/DemoFrame';
import DemoPlaceholder from '../DemoPlaceholder/DemoPlaceholder';
import { useJson } from '../useJson';
import { SWEEP_MS, nextKeyframeTime, sweepAt } from './sweep';
import styles from './ImageCompareDemo.module.css';

/*
 * Shared shell for the before/after demos (Grad-CAM, illumination). Data comes
 * from a manifest in public/:
 *   { samples: [{ id, label, before, after, width, height, alt }] }
 * `before`/`after` are image paths; `alt` describes the scene; the demo's
 * `labels` name the two sides. With no samples it shows `placeholder`.
 */

function ComparePlayer({ samples, title, description, labels, statuses, note }) {
  const pickerName = useId();
  const [sampleId, setSampleId] = useState(samples[0].id);
  const [t, setT] = useState(0);
  // A number once the visitor has dragged or used the keys; it ends the sweep.
  const [manual, setManual] = useState(null);
  const [run, setRun] = useState(0);
  const sample = samples.find((s) => s.id === sampleId) ?? samples[0];

  const sweep = sweepAt(t);
  const position = manual ?? sweep.position;
  const done = manual !== null || t >= SWEEP_MS;

  const restart = () => {
    setT(0);
    setManual(null);
    setRun((n) => n + 1);
  };
  const choose = (id) => {
    setSampleId(id);
    restart();
  };

  const status = manual !== null ? statuses.manual(Math.round(manual)) : statuses[sweep.stage];

  return (
    <DemoFrame
      title={title}
      description={description}
      status={status}
      done={done}
      run={run}
      meta={`${Math.round(position)}% ${labels.before}`}
      onTick={(dt) => setT((prev) => Math.min(SWEEP_MS, prev + dt))}
      onStep={() => setT((prev) => nextKeyframeTime(prev))}
      onReplay={restart}
      settings={samples.length > 1 && (
        <fieldset className={styles.picker}>
          <legend className={styles.pickerLegend}>Image</legend>
          {samples.map((s) => (
            <label key={s.id} className={styles.option}>
              <input type="radio" name={pickerName} value={s.id} checked={s.id === sample.id} onChange={() => choose(s.id)} />
              {s.label}
            </label>
          ))}
        </fieldset>
      )}
    >
      <CompareSlider
        before={{ src: sample.before, label: labels.before, alt: `${sample.alt} — ${labels.before}` }}
        after={{ src: sample.after, label: labels.after, alt: `${sample.alt} — ${labels.after}` }}
        width={sample.width}
        height={sample.height}
        position={position}
        onChange={setManual}
      />
      {note && <p className={styles.note}>{note}</p>}
    </DemoFrame>
  );
}

function ImageCompareDemo({ manifestUrl, title, placeholder, ...rest }) {
  const manifest = useJson(manifestUrl);
  const samples = manifest.status === 'ready' && Array.isArray(manifest.data?.samples)
    ? manifest.data.samples.filter((s) => s && s.id && s.before && s.after)
    : [];

  if (manifest.status === 'loading') return <p className={styles.loading}>loading images…</p>;
  if (samples.length === 0) {
    return <DemoPlaceholder title={title} badge="interactive explainer">{placeholder}</DemoPlaceholder>;
  }
  return <ComparePlayer samples={samples} title={title} {...rest} />;
}

export default ImageCompareDemo;
