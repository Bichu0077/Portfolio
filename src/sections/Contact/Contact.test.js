import { act, fireEvent, render, screen } from '@testing-library/react';
import { TOAST_MS, ToastProvider } from '../../app/ToastProvider';
import Contact from './Contact';

const renderContact = () => render(
  <ToastProvider>
    <Contact />
  </ToastProvider>,
);

afterEach(() => {
  delete navigator.clipboard;
  jest.useRealTimers();
});

test('email CTA, socials and resume are links', () => {
  renderContact();
  expect(screen.getByRole('link', { name: 'bichudnarayan@gmail.com' })).toHaveAttribute('href', 'mailto:bichudnarayan@gmail.com');
  expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute('href', 'https://github.com/Bichu0077');
  expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute('target', '_blank');
  expect(screen.getByRole('link', { name: /resume/i })).toBeInTheDocument();
});

test('copy email writes to the clipboard and shows a toast that goes away', async () => {
  jest.useFakeTimers();
  const writeText = jest.fn(() => Promise.resolve());
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  renderContact();

  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: /copy email/i }));
  });
  expect(writeText).toHaveBeenCalledWith('bichudnarayan@gmail.com');
  expect(screen.getByRole('status')).toHaveTextContent('Copied bichudnarayan@gmail.com');

  act(() => jest.advanceTimersByTime(TOAST_MS));
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
});

test('when copying is blocked, the toast shows the address instead', async () => {
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('denied')) } });
  document.execCommand = jest.fn(() => false);
  renderContact();
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: /copy email/i }));
  });
  expect(screen.getByRole('status')).toHaveTextContent('Couldn’t copy. The address is bichudnarayan@gmail.com');
  delete document.execCommand;
});
