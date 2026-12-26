import { useContext } from 'react';
import { CommandPaletteContext } from '../app/CommandPaletteProvider';

export function useCommandPalette() {
  return useContext(CommandPaletteContext);
}
