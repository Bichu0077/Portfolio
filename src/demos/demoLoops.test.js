import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { installIntersectionObserverMock, installRafMock, setDocumentHidden } from '../testUtils/animationMocks';
import ChunkingDemo from './ChunkingDemo/ChunkingDemo';
import SandboxPipelineDemo from './SandboxPipelineDemo/SandboxPipelineDemo';
import SlotRaceDemo from './SlotRaceDemo/SlotRaceDemo';

// The real demos inside the real DemoFrame, driven the way a visitor would:
// play, replay repeatedly, step, change settings, scroll away and back, hide
// the tab, run to the end. At no point may more than one frame be scheduled.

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

const MAX_FRAMES = 400; // 40 s of simulated wall clock at the 100 ms frame cap
const frames = (n, ms = 16) => act(() => {
  for (let i = 0; i < n; i += 1) raf.frame(ms);
});
const showOnScreen = (visible = true) => act(() => io.setIntersecting(visible));
const button = (name) => screen.getByRole('button', { name });
const click = (el) => act(() => {
  fireEvent.click(el);
});
const expectOneLoopAtMost = () => expect(raf.pending).toBeLessThanOrEqual(1);
const runToEnd = () => {
  let n = 0;
  for (; n < MAX_FRAMES && raf.pending > 0; n += 1) frames(1, 100);
  expect(n).toBeLessThan(MAX_FRAMES);
};

const scenarios = [
  {
    name: 'SlotRaceDemo',
    render: () => render(<SlotRaceDemo random={() => 0.1} />),
    changeSetting: () => click(screen.getByRole('switch', { name: /tentative holds/i })),
  },
  {
    name: 'SandboxPipelineDemo',
    render: () => render(<SandboxPipelineDemo />),
    changeSetting: () => click(screen.getByRole('radio', { name: /infinite loop/i })),
  },
  {
    name: 'ChunkingDemo',
    render: () => render(<ChunkingDemo />),
    changeSetting: () => click(screen.getByRole('radio', { name: /lower-mass star dies/i })),
  },
];

describe.each(scenarios)('$name', ({ render: renderDemo, changeSetting }) => {
  test('play, replay ×5, step ×10, settings, scroll and hidden tab never stack loops', () => {
    const { unmount } = renderDemo();
    showOnScreen();
    expect(raf.pending).toBe(1);
    frames(10);

    for (let i = 0; i < 5; i += 1) {
      click(button(/^replay$/i));
      expectOneLoopAtMost();
      frames(5);
      expect(raf.pending).toBe(1);
    }

    for (let i = 0; i < 10 && !button(/^step$/i).disabled; i += 1) {
      click(button(/^step$/i));
      expect(raf.pending).toBe(0); // stepping pauses
    }

    click(button(/^replay$/i));
    expect(raf.pending).toBe(1);

    changeSetting();
    expect(raf.pending).toBe(1);
    changeSetting();
    expectOneLoopAtMost();

    showOnScreen(false);
    expect(raf.pending).toBe(0);
    frames(5);
    expect(raf.pending).toBe(0);
    showOnScreen(true);
    expect(raf.pending).toBe(1);

    act(() => setDocumentHidden(true));
    expect(raf.pending).toBe(0);
    act(() => setDocumentHidden(false));
    expect(raf.pending).toBe(1);

    runToEnd();
    expect(raf.pending).toBe(0);

    unmount();
    expect(raf.pending).toBe(0);
  });

  test('changing a setting after the run finished plays the new run', () => {
    renderDemo();
    showOnScreen();
    runToEnd();
    expect(raf.pending).toBe(0);

    changeSetting();
    expect(raf.pending).toBe(1);
    expect(button(/^pause$/i)).toBeEnabled();
  });
});
