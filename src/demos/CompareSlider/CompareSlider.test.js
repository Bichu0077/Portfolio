import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import CompareSlider from './CompareSlider';

function Harness({ initial = 50 }) {
  const [position, setPosition] = useState(initial);
  return (
    <CompareSlider
      before={{ src: '/a.png', label: 'baseline', alt: 'scene — baseline' }}
      after={{ src: '/b.png', label: 'variant', alt: 'scene — variant' }}
      width={400}
      height={300}
      position={position}
      onChange={setPosition}
    />
  );
}

const slider = () => screen.getByRole('slider');
const key = (k) => fireEvent.keyDown(slider(), { key: k });

test('keyboard: arrows move by 5, Page keys by 20, Home/End jump to the ends', () => {
  render(<Harness />);
  expect(slider()).toHaveAttribute('tabindex', '0');
  expect(slider()).toHaveAttribute('aria-valuenow', '50');

  key('ArrowRight');
  expect(slider()).toHaveAttribute('aria-valuenow', '55');
  key('ArrowLeft');
  key('ArrowDown');
  expect(slider()).toHaveAttribute('aria-valuenow', '45');
  key('ArrowUp');
  key('PageUp');
  expect(slider()).toHaveAttribute('aria-valuenow', '70');
  key('PageDown');
  expect(slider()).toHaveAttribute('aria-valuenow', '50');

  key('Home');
  expect(slider()).toHaveAttribute('aria-valuenow', '0');
  expect(slider()).toHaveAttribute('aria-valuetext', '0% baseline, 100% variant');
  key('ArrowLeft'); // clamped
  expect(slider()).toHaveAttribute('aria-valuenow', '0');
  key('End');
  expect(slider()).toHaveAttribute('aria-valuenow', '100');
  key('PageUp');
  expect(slider()).toHaveAttribute('aria-valuenow', '100');
});

test('other keys are left alone (Tab still moves focus)', () => {
  render(<Harness />);
  const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
  slider().dispatchEvent(event);
  expect(event.defaultPrevented).toBe(false);
  expect(slider()).toHaveAttribute('aria-valuenow', '50');
});

test('dragging moves the divider to the pointer', () => {
  render(<Harness />);
  const wrap = slider().parentElement;
  wrap.getBoundingClientRect = () => ({ left: 100, width: 400, top: 0, height: 300, right: 500, bottom: 300 });
  // jsdom has no PointerEvent; a MouseEvent with a pointer type carries clientX/button.
  const pointer = (type, clientX) => fireEvent(wrap, new MouseEvent(type, { bubbles: true, button: 0, clientX }));
  pointer('pointermove', 300); // not dragging yet
  expect(slider()).toHaveAttribute('aria-valuenow', '50');
  pointer('pointerdown', 200);
  expect(slider()).toHaveAttribute('aria-valuenow', '25');
  pointer('pointermove', 400);
  expect(slider()).toHaveAttribute('aria-valuenow', '75');
  pointer('pointerup', 400);
  pointer('pointermove', 150);
  expect(slider()).toHaveAttribute('aria-valuenow', '75');
});

test('both images carry dimensions and lazy loading', () => {
  render(<Harness />);
  ['scene — baseline', 'scene — variant'].forEach((alt) => {
    const img = screen.getByRole('img', { name: alt });
    expect(img).toHaveAttribute('width', '400');
    expect(img).toHaveAttribute('height', '300');
    expect(img).toHaveAttribute('loading', 'lazy');
  });
});
