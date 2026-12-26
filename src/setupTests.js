// jest-dom adds custom jest matchers for asserting on DOM nodes.
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';

// react-router v7 expects these globals, which CRA's jsdom doesn't provide.
Object.assign(global, { TextDecoder, TextEncoder });

// jsdom has no canvas; returning null makes the hero overlay a no-op instead of
// logging "Not implemented" errors.
HTMLCanvasElement.prototype.getContext = () => null;

// jsdom doesn't implement scrolling; the navigation manager scrolls on every navigation.
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};

// Animations don't run under jsdom. motion.<tag> renders the plain <tag> with
// motion-only props stripped (one cached component per tag, so React doesn't
// remount on every render); presence and layout wrappers pass children through.
jest.mock('framer-motion', () => {
  const mockReact = require('react');
  const MOTION_PROPS = ['layout', 'layoutId', 'initial', 'animate', 'exit', 'transition', 'variants', 'whileHover', 'whileTap', 'whileInView'];
  const cache = new Map();
  const motionComponent = (tag) => {
    if (!cache.has(tag)) {
      cache.set(tag, ({ ref, children, ...props }) => {
        MOTION_PROPS.forEach((name) => delete props[name]);
        return mockReact.createElement(tag, { ref, ...props }, children);
      });
    }
    return cache.get(tag);
  };
  const Passthrough = ({ children }) => children;
  // Scroll-linked values: a static MotionValue stand-in (jsdom never scrolls).
  const motionValue = (initial) => ({ get: () => initial, set() {}, on: () => () => {} });
  return {
    motion: new Proxy({}, { get: (_, tag) => motionComponent(tag) }),
    AnimatePresence: Passthrough,
    LayoutGroup: Passthrough,
    MotionConfig: Passthrough,
    useIsPresent: () => true,
    useScroll: () => ({ scrollYProgress: motionValue(0) }),
    useTransform: () => motionValue(0),
    useSpring: (value) => value,
  };
});
