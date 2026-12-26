import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import { CaseStudy, Home } from '../../app/pages';
import { useCopyEmail } from '../../hooks/useCopyEmail';
import { useTheme } from '../../hooks/useTheme';
import { buildCommands } from './commands';
import { searchCommands } from './fuzzy';
import styles from './CommandPalette.module.css';

/**
 * Command palette (spec 7.9): a modal dialog holding a combobox input and a
 * listbox of commands. Focus stays in the input (the only tabbable element, so
 * Tab is trapped there); the highlighted option is conveyed with
 * aria-activedescendant. ↑/↓ move, Enter runs, Esc or a backdrop click closes.
 */
function CommandPalette({ onClose }) {
  const titleId = useId();
  const listId = useId();
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { theme, themes, setTheme } = useTheme();
  const copyEmail = useCopyEmail();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const commands = useMemo(
    () => buildCommands({ navigate, theme, themes, setTheme, copyEmail }),
    [navigate, theme, themes, setTheme, copyEmail],
  );
  const results = useMemo(() => searchCommands(commands, query), [commands, query]);
  const current = results[Math.min(active, results.length - 1)];
  const optionId = (command) => `${listId}-${command.id}`;
  const activeId = current ? optionId(current) : undefined;

  useEffect(() => {
    inputRef.current?.focus();
    // Navigation targets render without a Suspense gap once preloaded.
    Home.preload();
    CaseStudy.preload();
    // The page behind shouldn't scroll while the dialog is open.
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  const run = (command) => {
    onClose({ restoreFocus: command.restoreFocus !== false });
    command.run();
  };

  const onKeyDown = (event) => {
    const move = (delta) => {
      event.preventDefault();
      if (results.length) setActive((i) => (Math.min(i, results.length - 1) + delta + results.length) % results.length);
    };
    switch (event.key) {
      case 'ArrowDown':
        move(1);
        break;
      case 'ArrowUp':
        move(-1);
        break;
      case 'Enter':
        event.preventDefault();
        if (current) run(current);
        break;
      case 'Escape':
        event.preventDefault();
        // Don't let the nav menu's Escape handler also react.
        event.stopPropagation();
        onClose();
        break;
      case 'Tab':
        // The input is the dialog's only tabbable element: keep focus inside.
        event.preventDefault();
        break;
      default:
        break;
    }
  };

  return (
    // The backdrop is a mouse convenience; keyboard users close with Escape.
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onKeyDown}>
        <h2 id={titleId} className="visually-hidden">Command palette</h2>
        <div className={styles.search}>
          <FiSearch aria-hidden="true" className={styles.searchIcon} />
          <input
            ref={inputRef}
            className={styles.input}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeId}
            aria-label="Search sections, projects and actions"
            placeholder="Search sections, projects, actions…"
            autoComplete="off"
            spellCheck="false"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
          />
          <kbd className={styles.esc}>esc</kbd>
        </div>

        <ul id={listId} role="listbox" aria-label="Commands" className={styles.list}>
          {results.map((command) => {
            const selected = command === current;
            return (
              // Options are chosen through the input (aria-activedescendant); clicks are a pointer shortcut.
              <li
                key={command.id}
                id={optionId(command)}
                role="option"
                aria-selected={selected}
                className={selected ? `${styles.option} ${styles.active}` : styles.option}
                onMouseMove={() => {
                  if (!selected) setActive(results.indexOf(command));
                }}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => run(command)}
              >
                <span className={styles.label}>{command.label}</span>
                <span className={styles.group}>{command.group}</span>
              </li>
            );
          })}
        </ul>
        {results.length === 0 && (
          <p className={styles.empty} role="status">no detections for “{query}”</p>
        )}

        <p className={styles.hints} aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
          <span><kbd>↵</kbd> run</span>
          <span><kbd>esc</kbd> close</span>
        </p>
      </div>
    </div>
  );
}

export default CommandPalette;
