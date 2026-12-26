import React, { Suspense, useRef } from 'react';
import { useInView } from '../hooks/useInView';
import { demos } from './registry';
import styles from './DemoSlot.module.css';

/**
 * Reserves space for a demo and mounts it (fetching its chunk) only once it
 * scrolls into view, so demos never animate, or even exist, off screen.
 */
function DemoSlot({ name }) {
  const ref = useRef(null);
  const inView = useInView(ref, { threshold: 0.1 });
  const Demo = demos[name];

  return (
    <div ref={ref} className={styles.slot}>
      {inView ? (
        <Suspense fallback={<p className={styles.loading}>loading demo…</p>}>
          <Demo />
        </Suspense>
      ) : (
        <p className={styles.loading}>demo loads when visible</p>
      )}
    </div>
  );
}

export default DemoSlot;
