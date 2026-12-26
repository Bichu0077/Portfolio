import { fireEvent, render, screen, within } from '@testing-library/react';
import Experience from './Experience';

test('primary entries are expanded; the QML entry is compact and expands on demand', () => {
  render(<Experience />);
  const entries = within(screen.getByRole('region', { name: 'Experience' })).getAllByRole('heading', { level: 3 });
  expect(entries.map((h) => h.textContent)).toEqual([
    'Junior Software Developer Intern',
    'ML Research Intern',
    'Research Intern (Quantum Machine Learning)',
  ]);

  // Primary: bullets visible without interaction.
  expect(screen.getByText(/Built an automated Playwright suite/)).toBeVisible();
  expect(screen.getByText(/Designed a Cross-Attentive GRU/)).toBeVisible();

  // Secondary: collapsed behind a disclosure button.
  const toggle = screen.getByRole('button', { name: /show details for NIT Warangal/i });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  const details = document.getElementById(toggle.getAttribute('aria-controls'));
  expect(details).not.toBeVisible();
  expect(screen.getByText(/Studied variational quantum algorithms/)).not.toBeVisible();

  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(toggle).toHaveAccessibleName(/hide details for NIT Warangal/i);
  expect(screen.getByText(/Studied variational quantum algorithms/)).toBeVisible();
  expect(within(details).getByText('PennyLane')).toBeVisible();

  fireEvent.click(toggle);
  expect(details).not.toBeVisible();
});
