import { act, render } from '@testing-library/react';
import { installIntersectionObserverMock } from '../testUtils/animationMocks';
import { useActiveSection } from './useActiveSection';

const IDS = ['work', 'experience', 'about', 'contact'];

function Probe({ enabled }) {
  useActiveSection(IDS, enabled);
  return null;
}

let io;
let mutationObservers;
let OriginalMutationObserver;
beforeEach(() => {
  io = installIntersectionObserverMock();
  mutationObservers = new Set();
  OriginalMutationObserver = window.MutationObserver;
  window.MutationObserver = class extends OriginalMutationObserver {
    observe(...args) {
      mutationObservers.add(this);
      return super.observe(...args);
    }

    disconnect() {
      mutationObservers.delete(this);
      return super.disconnect();
    }
  };
});
afterEach(() => {
  io.restore();
  window.MutationObserver = OriginalMutationObserver;
  document.body.innerHTML = '';
});

const addSections = () => IDS.forEach((id) => {
  const section = document.createElement('section');
  section.id = id;
  document.body.appendChild(section);
});

test('when disabled (pages without sections) nothing observes at all', () => {
  render(<Probe enabled={false} />);
  expect(mutationObservers.size).toBe(0);
  expect(io.active).toBe(0);
});

test('waits for lazily mounted sections, then disconnects the MutationObserver', async () => {
  render(<Probe enabled />);
  expect(mutationObservers.size).toBe(1);
  expect(io.active).toBe(0);

  await act(async () => {
    addSections();
  });
  expect(mutationObservers.size).toBe(0);
  expect(io.active).toBe(1);

  // Further DOM churn (e.g. a playing demo) triggers no section work.
  await act(async () => {
    for (let i = 0; i < 20; i += 1) document.body.appendChild(document.createElement('span'));
  });
  expect(mutationObservers.size).toBe(0);
  expect(io.active).toBe(1);
});

test('sections already present: no MutationObserver is ever created; disabling disconnects', () => {
  addSections();
  const { rerender } = render(<Probe enabled />);
  expect(mutationObservers.size).toBe(0);
  expect(io.active).toBe(1);
  rerender(<Probe enabled={false} />);
  expect(io.active).toBe(0);
});
