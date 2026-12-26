import React from 'react';
import styles from './MetricPair.module.css';

/**
 * A static baseline → variant comparison. Unlike MetricCard it never animates:
 * for results whose significance is still open, a count-up would oversell them.
 */
function MetricPair({ label, baseline, variant }) {
  return (
    <div className={styles.card}>
      <p className={styles.values}>
        <span className={styles.baseline}>{baseline}</span>
        <span className={styles.arrow} aria-hidden="true">→</span>
        <span className="visually-hidden">to</span>
        <span className={styles.variant}>{variant}</span>
      </p>
      <p className={styles.label}>{label} · baseline → variant</p>
    </div>
  );
}

export default MetricPair;
