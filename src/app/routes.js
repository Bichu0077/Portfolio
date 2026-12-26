import React from 'react';
import Layout from './Layout';

// A single splat route: Layout renders the page routes itself (see pageRoutes.js)
// so it can animate between them.
export const routes = [{ path: '*', element: <Layout /> }];
