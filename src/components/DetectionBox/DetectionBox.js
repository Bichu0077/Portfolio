import React from 'react';
import { formatDetection } from './format';
import styles from './DetectionBox.module.css';

/**
 * Corner-bracket detection box with a label chip. Place it inside a
 * `position: relative` parent; it draws around the parent's edges, pushed out
 * by `offset` px. Purely decorative: aria-hidden and never takes pointer events.
 *
 * Visibility: `visible` controls it directly (fades when toggled). With
 * `revealOnHover`, it shows while its parent is hovered or contains a
 * :focus-visible element, so it needs no state. It must be a direct child.
 */
function DetectionBox({ label, confidence, visible = true, revealOnHover = false, offset = 8, className }) {
  const classes = [
    styles.box,
    revealOnHover ? styles.revealOnHover : visible && styles.visible,
    className,
  ];

  return (
    <span
      className={classes.filter(Boolean).join(' ')}
      style={{ '--detect-offset': `${offset}px` }}
      aria-hidden="true"
    >
      <span className={`${styles.corner} ${styles.topLeft}`} />
      <span className={`${styles.corner} ${styles.topRight}`} />
      <span className={`${styles.corner} ${styles.bottomLeft}`} />
      <span className={`${styles.corner} ${styles.bottomRight}`} />
      {label && <span className={styles.label}>{formatDetection(label, confidence)}</span>}
    </span>
  );
}

export default DetectionBox;
