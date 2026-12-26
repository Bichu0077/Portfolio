import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Toast from '../components/Toast/Toast';

export const TOAST_MS = 2500;

// Without a provider (isolated tests), showing a toast is a no-op.
export const ToastContext = createContext({ showToast: () => {} });

/** One toast at a time; a new message replaces the current one and restarts its timer. */
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(0);

  const showToast = useCallback((message) => {
    window.clearTimeout(timer.current);
    setToast({ message, id: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), TOAST_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toast toast={toast} />
    </ToastContext.Provider>
  );
}
