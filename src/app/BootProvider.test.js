import { act, fireEvent, render, screen } from '@testing-library/react';
import BootLoader from '../components/BootLoader/BootLoader';
import { BOOT_TIMING, BootProvider } from './BootProvider';

const renderLoader = () => render(
  <BootProvider>
    <BootLoader />
  </BootProvider>,
);

beforeEach(() => jest.useFakeTimers());

afterEach(() => {
  jest.useRealTimers();
  window.sessionStorage.clear();
});

test('runs loading → ready → done within 900ms and remembers the session', () => {
  renderLoader();
  expect(screen.getByRole('status')).toHaveTextContent('loading weights…');
  expect(window.sessionStorage.getItem('booted')).toBe('1');

  act(() => jest.advanceTimersByTime(BOOT_TIMING.ready));
  expect(screen.getByRole('status')).toHaveTextContent('model ready ✓');

  act(() => jest.advanceTimersByTime(BOOT_TIMING.done - BOOT_TIMING.ready));
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(BOOT_TIMING.done).toBeLessThanOrEqual(900);
});

test('a keypress skips the loader', () => {
  renderLoader();
  fireEvent.keyDown(window, { key: 'a' });
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('does not show again in the same session', () => {
  window.sessionStorage.setItem('booted', '1');
  renderLoader();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('unmounting mid-boot clears its timers and listeners', () => {
  const removeSpy = jest.spyOn(window, 'removeEventListener');
  const { unmount } = renderLoader();
  expect(jest.getTimerCount()).toBe(2);
  unmount();
  expect(jest.getTimerCount()).toBe(0);
  expect(removeSpy).toHaveBeenCalledWith('pointerdown', expect.any(Function));
  expect(removeSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
  removeSpy.mockRestore();
});
