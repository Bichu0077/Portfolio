import React from 'react';
import styles from './Toast.module.css';

// The live region is always mounted so screen readers announce each new message.
function Toast({ toast }) {
  return (
    <div className={styles.region} role="status" aria-live="polite">
      {toast && (
        <p key={toast.id} className={styles.toast}>{toast.message}</p>
      )}
    </div>
  );
}

export default Toast;
