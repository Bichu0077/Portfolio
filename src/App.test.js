import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('framer-motion', () => ({
  motion: new Proxy({}, {
    get: () => ({ children }) => <div>{children}</div>,
  }),
}));

test('renders the portfolio identity', () => {
  render(<App />);
  const linkElement = screen.getByRole('link', { name: /Bichu\s*Dev/i });
  expect(linkElement).toBeInTheDocument();
});
