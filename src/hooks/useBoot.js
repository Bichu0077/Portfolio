import { useContext } from 'react';
import { BootContext } from '../app/BootProvider';

export function useBoot() {
  return useContext(BootContext);
}
