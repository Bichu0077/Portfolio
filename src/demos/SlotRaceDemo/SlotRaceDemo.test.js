import { fireEvent, render, screen, within } from '@testing-library/react';
import SlotRaceDemo from './SlotRaceDemo';

// Reduced motion puts DemoFrame in step mode: no autoplay, "Next step" advances.
// That keeps these tests deterministic and covers the reduced-motion path.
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

const A_FIRST_PAYS = () => 0.1;
const nextStep = () => screen.getByRole('button', { name: /next step/i });
const MAX_STEPS = 50;
const stepUntilDone = () => {
  let steps = 0;
  for (; steps < MAX_STEPS && !nextStep().disabled; steps += 1) fireEvent.click(nextStep());
  expect(steps).toBeLessThan(MAX_STEPS);
};
const status = () => screen.getByRole('status');

test('step mode: no autoplay controls, keyboard-reachable buttons, simulated badge', () => {
  render(<SlotRaceDemo random={A_FIRST_PAYS} />);
  expect(screen.queryByRole('button', { name: /^play|^pause/i })).not.toBeInTheDocument();
  expect(screen.getByText('interactive explainer — simulated')).toBeInTheDocument();
  expect(status()).toHaveTextContent(/about to book/);
});

test('with holds, B is rejected while A holds the slot', () => {
  render(<SlotRaceDemo random={A_FIRST_PAYS} />);
  fireEvent.click(nextStep()); // A's hold
  expect(status()).toHaveTextContent(/A clicked Book first/);
  expect(screen.getByText('held · A')).toBeInTheDocument();

  fireEvent.click(nextStep()); // B's attempt
  expect(status()).toHaveTextContent(/B tried to book 6–7 PM and was turned away: A is holding it/);
  expect(screen.getByText('rejected: held by A')).toBeInTheDocument();
  expect(screen.getByText('held · A')).toBeInTheDocument();
  const log = screen.getByRole('list', { name: /server event log/i });
  expect(within(log).getByText(/409 held by A/)).toBeInTheDocument();
});

test('without holds, both users pay and it ends in a double booking', () => {
  render(<SlotRaceDemo random={A_FIRST_PAYS} />);
  fireEvent.click(screen.getByRole('switch', { name: /tentative holds/i }));
  expect(screen.getByRole('slider', { name: /hold ttl/i })).toBeDisabled();

  stepUntilDone();
  expect(status()).toHaveTextContent('Double booking: A and B both paid for 6–7 PM.');
  expect(screen.getByText(/Nothing reserved the slot between checking it and paying/)).toBeInTheDocument();
  const log = screen.getByRole('list', { name: /server event log/i });
  expect(within(log).getByText(/2 bookings for slot 18:00/)).toBeInTheDocument();
});

test('replay and the TTL slider restart the run', () => {
  render(<SlotRaceDemo random={A_FIRST_PAYS} />);
  fireEvent.click(nextStep());
  fireEvent.change(screen.getByRole('slider', { name: /hold ttl/i }), { target: { value: '30' } });
  expect(screen.getByText('30s')).toBeInTheDocument();
  expect(status()).toHaveTextContent(/about to book/);

  fireEvent.click(nextStep());
  expect(status()).toHaveTextContent(/30s hold/);
  fireEvent.click(screen.getByRole('button', { name: /replay/i }));
  expect(status()).toHaveTextContent(/about to book/);
});
