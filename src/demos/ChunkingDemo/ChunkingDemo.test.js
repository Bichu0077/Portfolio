import { fireEvent, render, screen, within } from '@testing-library/react';
import ChunkingDemo from './ChunkingDemo';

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
const column = (name) => screen.getByRole('region', { name });

test('labels scores as simulated and starts with the unsplit paragraph', () => {
  render(<ChunkingDemo />);
  expect(screen.getByText(/simulated retrieval scores/)).toBeInTheDocument();
  expect(screen.getByText('interactive explainer — simulated')).toBeInTheDocument();
  expect(screen.queryByRole('list', { name: /chunks/i })).not.toBeInTheDocument();
});

test('the split-answer query: fixed-size retrieves half an answer, semantic the whole', () => {
  render(<ChunkingDemo />);
  fireEvent.click(nextStep());
  const naive = within(column('Fixed-size')).getByRole('list');
  expect(within(naive).getAllByText(/cut mid-sentence/).length).toBeGreaterThan(0);
  expect(column('Semantic + overlap').querySelectorAll('mark').length).toBeGreaterThan(0);

  stepUntilDone();
  expect(within(column('Fixed-size')).getByText(/only part of the answer/)).toBeInTheDocument();
  expect(within(column('Semantic + overlap')).getByText(/contains the whole answer/)).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent(/Fixed-size retrieved chunk \d+, which holds only part/);
});

test('picking another query restarts the walkthrough with it', () => {
  render(<ChunkingDemo />);
  stepUntilDone();
  fireEvent.click(screen.getByRole('radio', { name: /lower-mass star dies/i }));
  expect(screen.queryByText(/contains the whole answer/)).not.toBeInTheDocument();
  stepUntilDone();
  expect(within(column('Fixed-size')).getByText(/contains the whole answer/)).toBeInTheDocument();
});
