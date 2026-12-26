import React, { Suspense, useLayoutEffect, useRef } from 'react';
import { useLocation, useRoutes } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useIsPresent } from 'framer-motion';
import BootLoader from '../components/BootLoader/BootLoader';
import Footer from '../components/Footer/Footer';
import Nav from '../components/Nav/Nav';
import SkipLink from '../components/SkipLink/SkipLink';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { CommandPaletteProvider } from './CommandPaletteProvider';
import { useNavigationManager } from './navigationManager';
import { pageRoutes } from './pageRoutes';
import styles from './Layout.module.css';

// Shared-element morph timing; reduced motion makes every transition instant.
const PAGE_TRANSITION = { duration: 0.45, ease: [0.2, 0.8, 0.2, 1] };
const INSTANT = { duration: 0 };

// One page in the transition. The current page stacks above the exiting one,
// and the inner div is what the navigation manager counter-translates.
function PageFrame({ ref, reducedMotion, children }) {
  const isPresent = useIsPresent();
  const innerRef = useRef(null);

  // Navigating back before this page finished exiting revives this same element;
  // drop the counter-translate it got when it left, or it would render offset.
  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!isPresent || !inner?.dataset.offset) return;
    inner.style.transform = '';
    delete inner.dataset.offset;
  }, [isPresent]);

  return (
    <motion.div
      ref={ref}
      className={styles.page}
      data-page={isPresent ? 'current' : 'exiting'}
      style={{ zIndex: isPresent ? 1 : 0 }}
      exit={{ opacity: 0, transition: reducedMotion ? INSTANT : { duration: 0.2 } }}
    >
      <div ref={innerRef} data-page-inner="">{children}</div>
    </motion.div>
  );
}

function Layout() {
  const location = useLocation();
  const element = useRoutes(pageRoutes, location);
  const reducedMotion = useReducedMotion();
  const { onExitComplete } = useNavigationManager();

  return (
    <CommandPaletteProvider>
      <SkipLink />
      <BootLoader />
      <Nav />
      <main id="main" tabIndex={-1} className={styles.main}>
        <MotionConfig transition={reducedMotion ? INSTANT : PAGE_TRANSITION}>
          {/* One LayoutGroup spans both pages so card and case-study layoutIds pair up. */}
          <LayoutGroup>
            <AnimatePresence mode="popLayout" initial={false} onExitComplete={onExitComplete}>
              <PageFrame key={location.pathname} reducedMotion={reducedMotion}>
                <Suspense fallback={null}>{element}</Suspense>
              </PageFrame>
            </AnimatePresence>
          </LayoutGroup>
        </MotionConfig>
      </main>
      <Footer />
    </CommandPaletteProvider>
  );
}

export default Layout;
