import React from 'react';
import styles from './SectionHeading.module.css';

// `id` lets the section use aria-labelledby.
function SectionHeading({ id, title }) {
  return <h2 id={id} className={styles.title}>{title}</h2>;
}

export default SectionHeading;
