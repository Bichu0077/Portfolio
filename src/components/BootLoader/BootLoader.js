import React from 'react';
import { useBoot } from '../../hooks/useBoot';
import styles from './BootLoader.module.css';

// A small status chip, not a curtain: the page underneath is usable throughout.
function BootLoader() {
  const { phase } = useBoot();
  if (phase === 'done') return null;

  const ready = phase === 'ready';

  return (
    <div className={ready ? `${styles.loader} ${styles.ready}` : styles.loader} role="status">
      <span className={styles.text}>{ready ? 'model ready ✓' : 'loading weights…'}</span>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.bar} />
      </span>
    </div>
  );
}

export default BootLoader;
