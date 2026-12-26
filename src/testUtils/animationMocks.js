/*
 * Deterministic stand-ins for the browser's animation and visibility APIs,
 * for tests that assert loops start, stop and never stack.
 */

/** Manual requestAnimationFrame: nothing runs until frame() is called. */
export function installRafMock() {
  const queue = new Map();
  let nextId = 1;
  let now = 1000;
  const original = {
    raf: window.requestAnimationFrame,
    caf: window.cancelAnimationFrame,
    now: performance.now,
  };

  window.requestAnimationFrame = (cb) => {
    const id = nextId;
    nextId += 1;
    queue.set(id, cb);
    return id;
  };
  window.cancelAnimationFrame = (id) => queue.delete(id);
  performance.now = () => now;

  return {
    /** Callbacks currently scheduled (a healthy single loop has at most 1). */
    get pending() {
      return queue.size;
    },
    /** Advance the clock by `ms` and run one frame, stamped `stamp` (default: the new clock). */
    frame(ms = 16, stamp) {
      now += ms;
      const callbacks = [...queue.values()];
      queue.clear();
      callbacks.forEach((cb) => cb(stamp ?? now));
    },
    advanceClock(ms) {
      now += ms;
    },
    restore() {
      window.requestAnimationFrame = original.raf;
      window.cancelAnimationFrame = original.caf;
      performance.now = original.now;
    },
  };
}

/** IntersectionObserver whose entries tests push with setIntersecting(). */
export function installIntersectionObserverMock() {
  const instances = new Set();
  class MockIntersectionObserver {
    constructor(callback) {
      this.callback = callback;
      this.targets = new Set();
      instances.add(this);
    }

    observe(el) {
      this.targets.add(el);
    }

    unobserve(el) {
      this.targets.delete(el);
    }

    disconnect() {
      this.targets.clear();
      instances.delete(this);
    }
  }
  const original = window.IntersectionObserver;
  window.IntersectionObserver = MockIntersectionObserver;

  return {
    get active() {
      return instances.size;
    },
    /** Report every observed element as intersecting (or not). */
    setIntersecting(isIntersecting) {
      [...instances].forEach((io) => {
        const entries = [...io.targets].map((target) => ({ target, isIntersecting }));
        if (entries.length) io.callback(entries, io);
      });
    },
    restore() {
      if (original) window.IntersectionObserver = original;
      else delete window.IntersectionObserver;
    },
  };
}

/** Flip document.hidden and fire visibilitychange. */
export function setDocumentHidden(hidden) {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') });
  document.dispatchEvent(new Event('visibilitychange'));
}
