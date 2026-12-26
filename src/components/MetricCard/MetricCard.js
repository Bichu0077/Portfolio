import React, { useRef } from 'react';
import { useCountUp } from '../../hooks/useCountUp';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import styles from './MetricCard.module.css';

const format = (value, decimals) => value.toLocaleString('en-US', {
  minimumFractionDigits: decimals,
  maximumFractionDigits: decimals,
});

/**
 * A headline number that counts up the first time it scrolls into view.
 * Screen readers get the final value only, never the intermediate frames.
 */
function MetricCard({ value, decimals = 0, prefix = '', suffix = '', label }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const reducedMotion = useReducedMotion();
  const current = useCountUp(value, { start: inView, instant: reducedMotion });

  return (
    <div ref={ref} className={styles.card}>
      <p className={styles.value}>
        <span aria-hidden="true">{prefix}{format(current, decimals)}{suffix}</span>
        <span className="visually-hidden">{prefix}{format(value, decimals)}{suffix}</span>
      </p>
      <p className={styles.label}>{label}</p>
    </div>
  );
}

export default MetricCard;
