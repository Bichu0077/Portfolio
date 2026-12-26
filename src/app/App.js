import React from 'react';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { BootProvider } from './BootProvider';
import { installNavigationManager } from './navigationManager';
import { ThemeProvider } from './ThemeProvider';
import { ToastProvider } from './ToastProvider';
import { routes } from './routes';

// Must run first: its popstate listener has to fire before the router's (see navigationManager.js).
installNavigationManager();
const router = createBrowserRouter(routes);

function App() {
  return (
    <ThemeProvider>
      <BootProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </BootProvider>
    </ThemeProvider>
  );
}

export default App;
