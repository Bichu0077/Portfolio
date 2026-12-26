import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/*
 * NAVIGATION MANAGER: HOW AND WHY
 *
 * Owns scroll restoration, hash scrolling and focus for the animated page
 * transitions in app/Layout.js. Read this whole block before changing anything
 * here, then re-run the morph checks in docs/REDESIGN_SPEC.md (desktop and 390px).
 *
 * WHY NOT <ScrollRestoration>
 *   The app *is* a data router, so React Router's component would run. But
 *   during a transition AnimatePresence keeps both pages mounted, and the
 *   card → case-study morph (shared layoutIds) is measured by framer-motion in
 *   *page* coordinates: snapshot before the DOM update, measure after. If the
 *   window scroll changes between the two, a card seen at viewport y=300 while
 *   scrolled to 1200 morphs in from page y=1500, i.e. off screen.
 *
 * HOW: SHIFT THE SCROLL BEFORE THE SNAPSHOT
 *   On an internal link click (document capture phase, before React Router's
 *   Link handler navigates) or a popstate (before the router's own listener),
 *   rebaseScroll() jumps the window to where the *next* page should be (0 for a
 *   new page, the saved position when going back) and counter-translates the
 *   outgoing page's [data-page-inner] by the same delta. Nothing moves on screen,
 *   so framer's snapshot already has the final scroll and the morph starts from
 *   where the user saw the card. body min-height is raised temporarily so a
 *   short outgoing page can't clamp the target. settle() undoes it once the
 *   exit finishes (AnimatePresence onExitComplete).
 *
 * LISTENER ORDERING
 *   Listeners on `window` run in registration order. A capture listener does
 *   NOT jump ahead of an earlier bubble listener at the target (verified in
 *   Chrome). createBrowserRouter() registers the router's popstate listener at
 *   App.js module load, and React may commit inside it. So
 *   installNavigationManager() must be called before createBrowserRouter(), or
 *   onPopState runs after the commit and sees the new pathname.
 *
 * BUGS FOUND IN THE BROWSER (all fixed; don't reintroduce them)
 *   1. Smooth scroll. global.css sets `html { scroll-behavior: smooth }`, which
 *      turns window.scrollTo() into an animation. The rebase then read a stale
 *      scrollY (delta 0, no counter-translate) and new pages ended mid-scroll.
 *      Every scroll here goes through jumpTo() with behavior: 'instant'.
 *   2. The 'default' key. React Router's first history entry has no key in
 *      history.state (only { idx: 0 }) and its location.key is 'default'. Going
 *      back to it looked up `undefined` and restored to 0. Hence
 *      `event.state?.key ?? 'default'`.
 *   3. Listener order. The popstate listener was first registered in a
 *      useEffect, after the router's, on the assumption that capture listeners
 *      fire first at the target. They don't, so it was moved to
 *      installNavigationManager(), called from App.js before the router exists.
 *   4. Revived exiting page. Going back before the old page finishes exiting
 *      makes AnimatePresence revive that same element, still carrying the
 *      counter-translate from when it left (the card rendered ~1200px off).
 *      PageFrame in Layout.js clears the transform when isPresent becomes true.
 *
 * FOCUS
 *   A PUSH to a new page focuses its h1[tabindex]; a POP refocuses the link the
 *   user left through (origins). Initial loads leave focus alone. Pages may
 *   still be suspending, so focusWhenReady() retries for up to 60 frames.
 *   Only one retry loop exists at a time; a newer navigation cancels it.
 */

const STORAGE_KEY = 'scroll-positions';
const MAX_STORED = 50;

function readStored() {
  try {
    return JSON.parse(window.sessionStorage.getItem(STORAGE_KEY)) ?? [];
  } catch (error) {
    return [];
  }
}

const positions = new Map(readStored()); // location key → scrollY when it was left
const origins = new Map(); // location key → href of the link used to leave it
const cameFrom = new Map(); // location key → pathname it was PUSHed from
let current = { key: null, pathname: null };
let rebased = false;

// global.css sets `scroll-behavior: smooth`, which would animate these jumps (and
// make the rebase read a stale scrollY). Restoration must be instant.
const jumpTo = (top) => window.scrollTo({ top, left: 0, behavior: 'instant' });

/** True when the page at `key` was opened from "/", so going back restores the card. */
export const cameFromHome = (key) => cameFrom.get(key) === '/';

const currentPage = () => document.querySelector('[data-page="current"] [data-page-inner]');

function rebaseScroll(target) {
  const page = currentPage();
  if (!page) return;
  rebased = true;
  // The incoming page isn't mounted yet; keep the document tall enough to hold `target`.
  document.body.style.minHeight = `${target + window.innerHeight}px`;
  const from = window.scrollY;
  jumpTo(target);
  const offset = Number(page.dataset.offset || 0) + (window.scrollY - from);
  page.dataset.offset = String(offset);
  page.style.transform = `translateY(${offset}px)`;
}

function settle() {
  rebased = false;
  document.body.style.minHeight = '';
}

function onClickCapture(event) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest?.('a[href]');
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
  // Back links go through history (popstate); that path rebases on its own.
  if (link.hasAttribute('data-nav-back')) return;
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin || url.pathname === current.pathname) return;

  positions.set(current.key, window.scrollY);
  origins.set(current.key, link.getAttribute('href'));
  rebaseScroll(0);
}

function onPopState(event) {
  // Same-page history entries (hash changes) are restored after the commit instead.
  if (window.location.pathname === current.pathname) return;
  positions.set(current.key, window.scrollY);
  // React Router keys the first history entry 'default' without storing a key in history.state.
  rebaseScroll(positions.get(event.state?.key ?? 'default') ?? 0);
}

// Coalesces scroll events into at most one pending frame.
let frame = 0;
export function onScroll() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    if (!rebased && current.key) positions.set(current.key, window.scrollY);
  });
}

function persist() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...positions].slice(-MAX_STORED)));
  } catch (error) {
    // Restoration across reloads is best-effort.
  }
}

export const FOCUS_MAX_FRAMES = 60;
let focusFrame = 0;

/**
 * Focus an element that may not exist yet (a page that is still loading).
 * Polls once per frame for at most FOCUS_MAX_FRAMES. Only one poll runs at a
 * time: a new request cancels the previous, so quick successive navigations
 * can't stack pollers or let a stale one grab focus later.
 */
export function focusWhenReady(find) {
  cancelAnimationFrame(focusFrame);
  focusFrame = 0;
  let framesLeft = FOCUS_MAX_FRAMES;
  const attempt = () => {
    focusFrame = 0;
    const el = find();
    if (el) {
      el.focus({ preventScroll: true });
      return;
    }
    if (framesLeft > 0) {
      framesLeft -= 1;
      focusFrame = requestAnimationFrame(attempt);
    }
  };
  attempt();
}

let installed = false;

/** Registers the global listeners. Idempotent; call before createBrowserRouter(). */
export function installNavigationManager() {
  if (installed) return;
  installed = true;
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  document.addEventListener('click', onClickCapture, true);
  window.addEventListener('popstate', onPopState);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pagehide', persist);
}

/** Call once, in the layout that renders the AnimatePresence page transition. */
export function useNavigationManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef(null);

  // App.js installs first in the browser; this covers renders without it (tests).
  useEffect(installNavigationManager, []);

  useLayoutEffect(() => {
    const prev = previous.current;
    previous.current = location;
    current = { key: location.key, pathname: location.pathname };
    if (!prev || navigationType === 'REPLACE') return;

    const pageChanged = prev.pathname !== location.pathname;
    if (navigationType === 'PUSH') {
      if (pageChanged) cameFrom.set(location.key, prev.pathname);
      if (location.hash) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
      } else if (pageChanged) {
        if (window.scrollY !== 0) jumpTo(0);
        focusWhenReady(() => currentPage()?.querySelector('h1[tabindex]'));
      }
    } else {
      // POP: a page change was already rebased to its saved position in onPopState.
      if (!pageChanged) jumpTo(positions.get(location.key) ?? 0);
      const href = origins.get(location.key);
      if (href) focusWhenReady(() => currentPage()?.querySelector(`a[href="${CSS.escape(href)}"]`));
    }

    if (!document.querySelector('[data-page="exiting"]')) settle();
  }, [location, navigationType]);

  // Pass to AnimatePresence: the outgoing page is gone, so the rebase can be undone.
  const onExitComplete = useCallback(settle, []);
  return { onExitComplete };
}
