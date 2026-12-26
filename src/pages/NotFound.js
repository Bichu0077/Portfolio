import React from 'react';
import { Link } from 'react-router-dom';
import DetectionBox from '../components/DetectionBox/DetectionBox';
import { pageTitle } from '../app/siteMeta';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import styles from './NotFound.module.css';

const META = { title: pageTitle('Not found'), description: 'This page does not exist.' };

function NotFound() {
  useDocumentMeta(META);

  return (
    <div className={styles.page}>
      <div className={styles.frame}>
        <DetectionBox label="detections" confidence={0} offset={0} />
        <p className={styles.code}>404</p>
      </div>
      <h1 tabIndex={-1} className={styles.title}>no detections found</h1>
      <p className={styles.text}>Nothing at this address.</p>
      <Link to="/" className={styles.home}>Back to home</Link>
    </div>
  );
}

export default NotFound;
