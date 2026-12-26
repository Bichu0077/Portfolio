import { installRafMock } from '../testUtils/animationMocks';
import { FOCUS_MAX_FRAMES, focusWhenReady, onScroll } from './navigationManager';

let raf;
beforeEach(() => {
  raf = installRafMock();
});
afterEach(() => raf.restore());

const runFrames = (n) => {
  for (let i = 0; i < n; i += 1) raf.frame(16);
};

test('focusWhenReady gives up after a bounded number of frames', () => {
  const find = jest.fn(() => null);
  focusWhenReady(find);
  runFrames(FOCUS_MAX_FRAMES * 3);
  expect(find).toHaveBeenCalledTimes(FOCUS_MAX_FRAMES + 1);
  expect(raf.pending).toBe(0);
});

test('a newer focus request cancels the older one, so pollers never stack', () => {
  const stale = jest.fn(() => null);
  const latest = jest.fn(() => null);
  focusWhenReady(stale);
  runFrames(5);
  focusWhenReady(latest);
  expect(raf.pending).toBe(1);
  stale.mockClear();
  runFrames(20);
  expect(stale).not.toHaveBeenCalled();
  expect(latest).toHaveBeenCalled();
});

test('focusWhenReady focuses the element once it appears, then stops', () => {
  const el = document.createElement('h1');
  el.tabIndex = -1;
  let present = false;
  focusWhenReady(() => (present ? el : null));
  document.body.appendChild(el);
  runFrames(3);
  present = true;
  runFrames(1);
  expect(el).toHaveFocus();
  expect(raf.pending).toBe(0);
  el.remove();
});

test('scroll events are coalesced into at most one pending frame', () => {
  for (let i = 0; i < 50; i += 1) onScroll();
  expect(raf.pending).toBe(1);
  raf.frame(16);
  expect(raf.pending).toBe(0);
});
