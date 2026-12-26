import React, { lazy } from 'react';

/**
 * React.lazy plus `.preload()`. React.lazy suspends on its first render even when
 * the chunk has already been fetched, which flashes the Suspense fallback and
 * breaks shared-element morphs. Once preloaded, this renders the module directly.
 */
export function lazyWithPreload(factory) {
  let Loaded = null;
  let promise = null;

  const load = () => {
    promise ??= factory().then((module) => {
      Loaded = module.default;
      return module;
    });
    return promise;
  };

  const LazyComponent = lazy(load);

  function Preloadable(props) {
    const Component = Loaded ?? LazyComponent;
    return <Component {...props} />;
  }
  Preloadable.preload = load;
  return Preloadable;
}
