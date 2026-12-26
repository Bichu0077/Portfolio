import { act, render, screen } from '@testing-library/react';
import { installIntersectionObserverMock, installRafMock } from '../../testUtils/animationMocks';
import MetricCard from './MetricCard';

let raf;
let io;
beforeEach(() => {
  raf = installRafMock();
  io = installIntersectionObserverMock();
});
afterEach(() => {
  raf.restore();
  io.restore();
});

const shown = () => screen.getByText((_, el) => el?.getAttribute('aria-hidden') === 'true' && el.tagName === 'SPAN').textContent;

test('counts up only once in view, then stops scheduling frames', () => {
  render(<MetricCard value={25} suffix="%" label="gain" />);
  expect(raf.pending).toBe(0);
  expect(shown()).toBe('0%');

  act(() => io.setIntersecting(true));
  expect(raf.pending).toBe(1);
  act(() => {
    for (let i = 0; i < 100; i += 1) raf.frame(16); // 1.6 s > the 1.2 s count
  });
  expect(shown()).toBe('25%');
  expect(raf.pending).toBe(0);
  // In view latches: scrolling away and back doesn't restart the count.
  expect(io.active).toBe(0);
});

test('unmounting mid-count cancels the frame', () => {
  const { unmount } = render(<MetricCard value={99} label="delivery" />);
  act(() => io.setIntersecting(true));
  act(() => raf.frame(100));
  expect(raf.pending).toBe(1);
  unmount();
  expect(raf.pending).toBe(0);
});
