import React, { useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ThemeContext } from '../../app/ThemeProvider';
import DemoFrame from '../DemoFrame/DemoFrame';
import DemoPlaceholder from '../DemoPlaceholder/DemoPlaceholder';
import { useJson } from '../useJson';
import { MANIFEST_URL, PIPELINE, nextEventTime, normaliseSample, parseColor, planRun, rampColor, stateAt } from './caption';
import styles from './AttentionCaptionDemo.module.css';

const TITLE = 'Attention while captioning';
const ILLUSTRATIVE = 'illustrative attention, not model output';
const MAX_DPR = 2;
// Heatmap colours come from the theme: violet → coral → lime.
const RAMP_TOKENS = ['--accent', '--accent-3', '--accent-2'];

function readRamp() {
  const computed = getComputedStyle(document.documentElement);
  const stops = RAMP_TOKENS.map((name) => parseColor(computed.getPropertyValue(name)));
  return stops.every(Boolean) ? { stops, line: computed.getPropertyValue('--ink').trim() } : null;
}

/**
 * Draws one attention map over the image. The rows×cols weights are painted
 * into a tiny canvas and scaled up with smoothing, which gives a soft heatmap
 * for free. The backing store follows devicePixelRatio (capped at 2).
 */
function Heatmap({ weights, rows, cols }) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);
  const theme = useContext(ThemeContext)?.theme;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height, dpr: Math.min(window.devicePixelRatio || 1, MAX_DPR) });
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !size) return;
    const ramp = readRamp();
    const { width, height, dpr } = size;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (!ramp) return;

    if (weights) {
      const max = Math.max(...weights) || 1;
      const small = document.createElement('canvas');
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext('2d');
      const image = sctx.createImageData(cols, rows);
      weights.forEach((w, i) => {
        const v = w / max;
        const [r, g, b] = rampColor(ramp.stops, v);
        image.data.set([r, g, b, Math.round(255 * 0.78 * v ** 0.8)], i * 4);
      });
      sctx.putImageData(image, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(small, 0, 0, width, height);
    }

    // The region grid the decoder attends over, snapped to device pixels.
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = ramp.line;
    ctx.lineWidth = 1 / dpr;
    ctx.beginPath();
    for (let c = 1; c < cols; c += 1) {
      const x = Math.round((width * c) / cols * dpr) / dpr + 0.5 / dpr;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let r = 1; r < rows; r += 1) {
      const y = Math.round((height * r) / rows * dpr) / dpr + 0.5 / dpr;
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }, [weights, rows, cols, size, theme]);

  return <canvas ref={ref} className={styles.heatmap} aria-hidden="true" />;
}

function CaptionPlayer({ samples }) {
  const pickerName = useId();
  const [sampleId, setSampleId] = useState(samples[0].id);
  const meta = samples.find((s) => s.id === sampleId) ?? samples[0];
  const data = useJson(meta.data);
  const [t, setT] = useState(0);
  const [pinned, setPinned] = useState(null);
  const [hovered, setHovered] = useState(null);

  const sample = useMemo(() => {
    if (data.status !== 'ready') return null;
    try {
      return normaliseSample(data.data);
    } catch (error) {
      return null;
    }
  }, [data]);
  const plan = useMemo(() => (sample ? planRun(sample) : null), [sample]);
  const view = plan ? stateAt(plan, sample, t) : null;

  const reset = () => {
    setT(0);
    setPinned(null);
    setHovered(null);
  };
  const choose = (id) => {
    setSampleId(id);
    reset();
  };

  const shown = hovered ?? pinned ?? view?.tokenIndex ?? -1;
  const broken = data.status === 'error' || (data.status === 'ready' && !sample);

  let status = 'Loading the sample…';
  if (broken) status = 'This sample’s attention file is missing or malformed.';
  else if (view) status = view.status;

  return (
    <DemoFrame
      title={TITLE}
      description="The caption is generated word by word. For each word, the heatmap shows which image regions the decoder's cross-attention weighted most."
      status={status}
      // No sample yet: hold the loop off. The new plan restarts playback when it arrives.
      done={view ? view.done : true}
      run={plan}
      meta={view ? `word ${Math.max(0, view.tokenIndex + 1)}/${sample.tokens.length}` : null}
      onTick={(dt) => plan && setT((prev) => Math.min(plan.duration, prev + dt))}
      onStep={() => plan && setT((prev) => nextEventTime(plan, prev))}
      onReplay={reset}
      settings={samples.length > 1 && (
        <fieldset className={styles.picker}>
          <legend className={styles.pickerLegend}>Image</legend>
          {samples.map((s) => (
            <label key={s.id} className={styles.option}>
              <input type="radio" name={pickerName} value={s.id} checked={s.id === meta.id} onChange={() => choose(s.id)} />
              {s.label}
            </label>
          ))}
        </fieldset>
      )}
    >
      <div className={styles.layout}>
        <div>
          <div className={styles.imageWrap}>
            <img
              className={styles.image}
              src={meta.image}
              width={meta.width}
              height={meta.height}
              alt={meta.alt ?? ''}
              loading="lazy"
              decoding="async"
            />
            {sample && (
              <Heatmap weights={shown >= 0 ? sample.attention[shown] : null} rows={sample.rows} cols={sample.cols} />
            )}
            <span className={styles.chip}>{ILLUSTRATIVE}</span>
          </div>
          <p className={styles.mapLabel}>
            {sample && shown >= 0 ? <>attention for “{sample.tokens[shown]}”</> : 'no word yet'}
          </p>

          <div className={styles.caption} role="group" aria-label="Generated caption">
            {sample && view && sample.tokens.slice(0, view.tokenIndex + 1).map((token, i) => (
              <button
                // Tokens can repeat ("a … a"), so the index is part of the key.
                key={`${i}-${token}`}
                type="button"
                className={i === shown ? `${styles.word} ${styles.active}` : styles.word}
                aria-pressed={pinned === i}
                aria-label={`${token}, show attention`}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                onClick={() => setPinned((p) => (p === i ? null : i))}
              >
                {token}
              </button>
            ))}
            {view && !view.done && <span className={styles.caret} aria-hidden="true">▍</span>}
          </div>
        </div>

        <ol className={styles.pipeline} aria-label="Model pipeline">
          {PIPELINE.map((stage) => {
            const current = view?.stage === stage.id;
            return (
              <li key={stage.id} className={current ? `${styles.stage} ${styles.current}` : styles.stage} aria-current={current ? 'step' : undefined}>
                <span className={styles.stageLabel}>{stage.label}</span>
                <span className={styles.stageDetail}>{stage.detail}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </DemoFrame>
  );
}

/** Captioning paper: per-word cross-attention over image regions (spec 7.6). */
function AttentionCaptionDemo() {
  const manifest = useJson(MANIFEST_URL);
  const samples = manifest.status === 'ready' && Array.isArray(manifest.data?.samples)
    ? manifest.data.samples.filter((s) => s && s.id && s.image && s.data)
    : [];

  if (manifest.status === 'loading') return <p className={styles.loading}>loading samples…</p>;
  if (samples.length === 0) {
    return (
      <DemoPlaceholder title={TITLE} badge={ILLUSTRATIVE}>
        <p>Sample images and attention maps go here.</p>
        {/* Kept visible on purpose: it marks content the owner still has to add. */}
        <p>TODO(bichu): add images and per-token attention JSON to public/assets/caption/ and list them in manifest.json.</p>
      </DemoPlaceholder>
    );
  }
  return <CaptionPlayer samples={samples} />;
}

export default AttentionCaptionDemo;
