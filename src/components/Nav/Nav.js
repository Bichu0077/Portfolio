import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiCommand, FiMenu, FiMoon, FiSun, FiX, FiZap } from 'react-icons/fi';
import { profile } from '../../data/profile';
import { useActiveSection } from '../../hooks/useActiveSection';
import { useCommandPalette } from '../../hooks/useCommandPalette';
import { useTheme } from '../../hooks/useTheme';
import styles from './Nav.module.css';

const SECTIONS = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];
const SECTION_IDS = SECTIONS.map((section) => section.id);
const initials = profile.name.split(' ').map((part) => part[0]).join('');
const THEME_ICONS = { dark: FiMoon, light: FiSun, signal: FiZap };

// Pointer clicks reveal from the cursor; keyboard activation (detail 0) from the button centre.
function eventOrigin(event) {
  if (event.detail > 0) return { x: event.clientX, y: event.clientY };
  const rect = event.currentTarget.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

function Nav() {
  const { theme, themes, cycleTheme } = useTheme();
  const palette = useCommandPalette();
  const location = useLocation();
  // Sections exist only on the home page; elsewhere nothing should observe.
  const active = useActiveSection(SECTION_IDS, location.pathname === '/');
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef(null);

  const nextTheme = themes[(themes.indexOf(theme) + 1) % themes.length];
  const ThemeIcon = THEME_ICONS[theme];

  useEffect(() => setMenuOpen(false), [location.key]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Primary">
        <Link to="/" className={styles.logo}>
          {/* Initials only: the hero sets the full name right below. */}
          <span aria-hidden="true">{initials}</span>
          <span className="visually-hidden">{profile.name}, home</span>
        </Link>

        <ul id="nav-menu" className={menuOpen ? `${styles.links} ${styles.open}` : styles.links}>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <Link
                to={{ pathname: '/', hash: `#${id}` }}
                className={styles.link}
                aria-current={location.pathname === '/' && active === id ? 'location' : undefined}
              >
                {label}
              </Link>
            </li>
          ))}
          <li>
            <a href={profile.resume} className={styles.resume} target="_blank" rel="noopener noreferrer">
              Resume
            </a>
          </li>
        </ul>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={(event) => cycleTheme(eventOrigin(event))}
            aria-label={`Theme: ${theme}. Switch to ${nextTheme}`}
          >
            <ThemeIcon aria-hidden="true" />
            <span className={styles.themeName}>{theme}</span>
          </button>
          <button
            type="button"
            className={styles.iconButton}
            onClick={palette.open}
            aria-haspopup="dialog"
            aria-label="Open command palette"
            aria-keyshortcuts="Control+K Meta+K"
          >
            <FiCommand aria-hidden="true" />
            <kbd className={styles.kbd}>K</kbd>
          </button>
          <button
            ref={toggleRef}
            type="button"
            className={`${styles.iconButton} ${styles.menuToggle}`}
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="nav-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          </button>
        </div>
      </nav>
    </header>
  );
}

export default Nav;
