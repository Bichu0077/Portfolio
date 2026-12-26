import { render } from '@testing-library/react';
import DetectionBox from './DetectionBox';

test('renders a decorative box with a formatted label', () => {
  const { container } = render(<DetectionBox label="ml_engineer" confidence={0.97} />);
  const box = container.firstChild;
  expect(box).toHaveAttribute('aria-hidden', 'true');
  expect(box).toHaveTextContent('ml_engineer 0.97');
});

test('omits the chip without a label and applies the offset', () => {
  const { container } = render(<DetectionBox offset={4} />);
  expect(container.firstChild).toHaveTextContent('');
  expect(container.firstChild).toHaveStyle({ '--detect-offset': '4px' });
});
