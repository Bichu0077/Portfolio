import { useContext } from 'react';
import { ToastContext } from '../app/ToastProvider';

export function useToast() {
  return useContext(ToastContext);
}
