import React, { useId } from 'react';
import styles from './DemoPlaceholder.module.css';

/**
 * What a data-driven demo shows while its assets aren't in public/ yet: the
 * demo's title and badge, plus a note saying what to add. No controls, no loop.
 */
function DemoPlaceholder({ title, badge, children }) {
  const titleId = useId();
  return (
    <figure className={styles.frame} aria-labelledby={titleId}>
      <div className={styles.header}>
        <h3 id={titleId} className={styles.title}>{title}</h3>
        {badge && <span className={styles.badge}>{badge}</span>}
      </div>
      <div className={styles.body}>{children}</div>
    </figure>
  );
}

export default DemoPlaceholder;
