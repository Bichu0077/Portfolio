import React, { useRef } from 'react';
import styles from './CompareSlider.module.css';

const KEY_STEP = 5;
const PAGE_STEP = 20;
const clampPercent = (v) => Math.min(100, Math.max(0, v));

/**
 * Before/after image comparison. `position` (0–100) is how much of the
 * "before" image shows, from the left; the "after" image fills the rest.
 * Controlled: the parent owns `position` and gets every change via onChange.
 *
 * Drag anywhere on the images (pointer capture keeps the drag going outside),
 * or focus the handle and use Arrow keys (±5), Page Up/Down (±20), Home/End.
 */
function CompareSlider({ before, after, position, onChange, width, height }) {
  const wrapRef = useRef(null);
  const dragging = useRef(false);

  const fromPointer = (event) => {
    const rect = wrapRef.current.getBoundingClientRect();
    if (!rect.width) return;
    onChange(clampPercent(((event.clientX - rect.left) / rect.width) * 100));
  };

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    dragging.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    fromPointer(event);
  };
  const onPointerMove = (event) => {
    if (dragging.current) fromPointer(event);
  };
  const endDrag = () => {
    dragging.current = false;
  };

  const onKeyDown = (event) => {
    const moves = {
      ArrowLeft: -KEY_STEP,
      ArrowDown: -KEY_STEP,
      ArrowRight: KEY_STEP,
      ArrowUp: KEY_STEP,
      PageDown: -PAGE_STEP,
      PageUp: PAGE_STEP,
    };
    let next;
    if (event.key in moves) next = position + moves[event.key];
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 100;
    else return;
    event.preventDefault();
    onChange(clampPercent(Math.round(next)));
  };

  const shown = Math.round(position);

  return (
    <div
      ref={wrapRef}
      className={styles.wrap}
      style={{ '--split': `${position}%` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <img className={styles.image} src={before.src} alt={before.alt} width={width} height={height} loading="lazy" decoding="async" draggable="false" />
      <img
        className={`${styles.image} ${styles.after}`}
        src={after.src}
        alt={after.alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        draggable="false"
      />
      <span className={`${styles.chip} ${styles.chipBefore}`} aria-hidden="true">{before.label}</span>
      <span className={`${styles.chip} ${styles.chipAfter}`} aria-hidden="true">{after.label}</span>
      <div
        className={styles.handle}
        role="slider"
        tabIndex={0}
        aria-label={`Comparison divider: ${before.label} on the left, ${after.label} on the right`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={shown}
        aria-valuetext={`${shown}% ${before.label}, ${100 - shown}% ${after.label}`}
        aria-orientation="horizontal"
        onKeyDown={onKeyDown}
      >
        <span className={styles.grip} aria-hidden="true">⟷</span>
      </div>
    </div>
  );
}

export default CompareSlider;
