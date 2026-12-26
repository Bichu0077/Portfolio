import React from 'react';
import styles from './SkipLink.module.css';

function SkipLink() {
  return (
    <a href="#main" className={styles.skipLink}>
      Skip to content
    </a>
  );
}

export default SkipLink;
