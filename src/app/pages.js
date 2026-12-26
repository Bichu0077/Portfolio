import { lazyWithPreload } from './lazyWithPreload';

// Route-level code splitting. Pages are imported only dynamically here, so
// components can import these (e.g. to preload) without import cycles.
export const Home = lazyWithPreload(() => import('../pages/Home'));
export const CaseStudy = lazyWithPreload(() => import('../pages/CaseStudy'));
export const NotFound = lazyWithPreload(() => import('../pages/NotFound'));
