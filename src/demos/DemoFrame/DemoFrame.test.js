import React, { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { installIntersectionObserverMock, installRafMock, setDocumentHidden } from '../../testUtils/animationMocks';
import DemoFrame, { clampFrame } from './DemoFrame';

// A minimal demo: simulated time t advances by dt until `duration`.
function TestDemo({ onTickSpy = () => {}, duration = 1000 }) {
  const [t, setT] = useState(0);
  return (
    <DemoFrame
      title="Test demo"
      status={`simulated time ${t}`}
      done={t >= duration}
      onTick={(dt) => {
        onTickSpy(dt);
        setT((prev) => Math.min(duration, prev + dt));
      }}
      onStep={() => setT((prev) => Math.min(duration, prev + 100))}
      onReplay={() => setT(0)}
    >
      <p>t={t}</p>
    </DemoFrame>
  );
}

let raf;
let io;
beforeEach(() => {
  raf = installRafMock();
  io = installIntersectionObserverMock();
});
afterEach(() => {
  raf.restore();
  io.restore();
  setDocumentHidden(false);
});

const frames = (n, ms = 16) => act(() => {
  for (let i = 0; i < n; i += 1) raf.frame(ms);
});
const showOnScreen = (visible = true) => act(() => io.setIntersecting(visible));
const button = (name) => screen.getByRole('button', { name });

test('does not start a loop until the observer reports the demo on screen', () => {
  render(<TestDemo />);
  expect(raf.pending).toBe(0);
  showOnScreen();
  expect(raf.pending).toBe(1);
});

test('replay, play/pause and step never stack loops', () => {
  render(<TestDemo duration={1e9} />);
  showOnScreen();
  const actions = [
    () => fireEvent.click(button(/^replay$/i)),
    () => fireEvent.click(button(/^pause$/i)),
    () => fireEvent.click(button(/^play$/i)),
    () => fireEvent.click(button(/^replay$/i)),
    () => fireEvent.click(button(/^replay$/i)),
    () => fireEvent.click(button(/^step$/i)),
    () => fireEvent.click(button(/^play$/i)),
    () => fireEvent.click(button(/^replay$/i)),
  ];
  actions.forEach((action) => {
    act(action);
    expect(raf.pending).toBeLessThanOrEqual(1);
    frames(3);
    expect(raf.pending).toBeLessThanOrEqual(1);
  });
  // Playing after the last replay: exactly one loop.
  expect(raf.pending).toBe(1);
});

test('stops when scrolled off screen and resumes when back', () => {
  const onTick = jest.fn();
  render(<TestDemo onTickSpy={onTick} />);
  showOnScreen();
  frames(2);
  showOnScreen(false);
  expect(raf.pending).toBe(0);
  onTick.mockClear();
  frames(10);
  expect(onTick).not.toHaveBeenCalled();
  showOnScreen();
  expect(raf.pending).toBe(1);
});

test('stops while the tab is hidden', () => {
  const onTick = jest.fn();
  render(<TestDemo onTickSpy={onTick} />);
  showOnScreen();
  act(() => setDocumentHidden(true));
  expect(raf.pending).toBe(0);
  onTick.mockClear();
  frames(10);
  expect(onTick).not.toHaveBeenCalled();
  act(() => setDocumentHidden(false));
  expect(raf.pending).toBe(1);
});

test('stops by itself when the run is done, and on unmount', () => {
  const { unmount } = render(<TestDemo duration={160} />);
  showOnScreen();
  frames(20);
  expect(screen.getByText('t=160', { selector: 'p' })).toBeInTheDocument();
  expect(raf.pending).toBe(0);

  fireEvent.click(button(/^replay$/i));
  expect(raf.pending).toBe(1);
  unmount();
  expect(raf.pending).toBe(0);
});

test('frame deltas are clamped: never negative, never more than 100 ms', () => {
  const onTick = jest.fn();
  render(<TestDemo onTickSpy={onTick} />);
  showOnScreen();
  // rAF stamps are the frame start time and can precede the loop's own clock.
  act(() => raf.frame(0, performance.now() - 50));
  act(() => raf.frame(5000));
  expect(onTick.mock.calls.map(([dt]) => dt)).toEqual([0, 100]);
  expect(clampFrame(-3)).toBe(0);
  expect(clampFrame(42)).toBe(42);
  expect(clampFrame(1e6)).toBe(100);
});

test('exposes data-playing so demo CSS can pause its own animations', () => {
  render(<TestDemo />);
  const figure = screen.getByRole('figure');
  expect(figure).toHaveAttribute('data-playing', 'false');
  showOnScreen();
  expect(figure).toHaveAttribute('data-playing', 'true');
  fireEvent.click(button(/^pause$/i));
  expect(figure).toHaveAttribute('data-playing', 'false');
});
