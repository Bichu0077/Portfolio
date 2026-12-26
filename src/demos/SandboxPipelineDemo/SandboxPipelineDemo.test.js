import { fireEvent, render, screen, within } from '@testing-library/react';
import SandboxPipelineDemo from './SandboxPipelineDemo';

// Reduced motion → DemoFrame step mode: deterministic, and covers that path.
let originalMatchMedia;
beforeEach(() => {
  originalMatchMedia = window.matchMedia;
  window.matchMedia = (query) => ({
    matches: query.includes('prefers-reduced-motion'),
    addEventListener() {},
    removeEventListener() {},
  });
});
afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

const MAX_STEPS = 50;
const nextStep = () => screen.getByRole('button', { name: /next step/i });
const stepUntilDone = () => {
  let steps = 0;
  for (; steps < MAX_STEPS && !nextStep().disabled; steps += 1) fireEvent.click(nextStep());
  expect(steps).toBeLessThan(MAX_STEPS);
};
const choose = (label) => fireEvent.click(screen.getByRole('radio', { name: label }));
const testRow = (n) => within(screen.getByRole('list', { name: /test results/i })).getAllByRole('listitem')[n - 1];

test('accepted passes all tests', () => {
  render(<SandboxPipelineDemo />);
  choose('Accepted');
  stepUntilDone();
  expect(screen.getByText('Accepted · 6/6 passed')).toBeInTheDocument();
  for (let n = 1; n <= 6; n += 1) expect(testRow(n)).toHaveTextContent('pass');
  expect(screen.queryByText('Hint')).not.toBeInTheDocument();
});

test('wrong answer fails on test 4 and then shows a hint', () => {
  render(<SandboxPipelineDemo />);
  choose('Wrong answer on test 4');
  stepUntilDone();
  // The verdict repeats the preset's radio label, so match the verdict paragraph only.
  expect(screen.getByText('Wrong answer on test 4', { selector: 'p' })).toBeInTheDocument();
  expect(testRow(4)).toHaveTextContent('fail');
  expect(testRow(5)).toHaveTextContent('skipped');
  expect(screen.getByText('Hint').parentElement).toHaveTextContent(/assumes positive numbers/);
  expect(screen.getByRole('status')).toHaveTextContent(/^Hint:/);
});

test('infinite loop ends in TLE with the container terminated', () => {
  render(<SandboxPipelineDemo />);
  choose('Infinite loop');
  stepUntilDone();
  expect(screen.getByText('TLE — container terminated')).toBeInTheDocument();
  expect(testRow(3)).toHaveTextContent('TLE');
  expect(screen.getByText('2000 / 2000 ms')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent(/TLE — container terminated/);
  const frames = screen.getByRole('list', { name: /websocket frames/i });
  expect(within(frames).getByText(/SIGKILL/)).toBeInTheDocument();
});

test('the solution is shown read-only and changes with the preset', () => {
  render(<SandboxPipelineDemo />);
  expect(screen.getByLabelText(/submitted solution: accepted, read-only/i)).toHaveTextContent('if target - n in seen:');
  choose('Infinite loop');
  expect(screen.getByLabelText(/submitted solution: infinite loop/i)).toHaveTextContent('# j is never incremented');
});
