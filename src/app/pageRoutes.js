import React from 'react';
import { CaseStudy, Home, NotFound } from './pages';

// Rendered by Layout through useRoutes(pageRoutes, location). Each page in the
// AnimatePresence transition keeps the location it was rendered with, so an
// exiting page doesn't re-render against the new URL.
export const pageRoutes = [
  { path: '/', element: <Home /> },
  { path: '/work/:slug', element: <CaseStudy /> },
  { path: '*', element: <NotFound /> },
];
