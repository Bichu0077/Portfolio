import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CommandPalette from '../components/CommandPalette/CommandPalette';
import { isPaletteHotkey, useHotkey } from '../hooks/useHotkey';

export const CommandPaletteContext = createContext({ isOpen: false, open: () => {}, close: () => {} });

/**
 * Owns the palette's open state and the Ctrl/Cmd+K hotkey. Remembers what had
 * focus when it opened and returns focus there on close, unless the command
 * moved to another page (the navigation manager focuses that page's h1).
 * Must render inside the router: commands navigate.
 */
export function CommandPaletteProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const restoreRef = useRef(false);

  const open = useCallback(() => {
    triggerRef.current = document.activeElement;
    setIsOpen(true);
  }, []);

  const close = useCallback(({ restoreFocus = true } = {}) => {
    restoreRef.current = restoreFocus;
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (isOpen || !restoreRef.current) return;
    restoreRef.current = false;
    const trigger = triggerRef.current;
    if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: true });
  }, [isOpen]);

  useHotkey(isPaletteHotkey, (event) => {
    // Browsers bind Ctrl+K to the address bar; the page takes it here.
    event.preventDefault();
    if (isOpen) close();
    else open();
  });

  const value = useMemo(() => ({ isOpen, open, close }), [isOpen, open, close]);

  return (
    <CommandPaletteContext.Provider value={value}>
      {children}
      {isOpen && <CommandPalette onClose={close} />}
    </CommandPaletteContext.Provider>
  );
}
