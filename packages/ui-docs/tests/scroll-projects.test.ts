import { afterEach, expect, it, vi } from 'vite-plus/test';
import { scrollProjects } from '../src/components/scrollProjects';

afterEach(() => vi.unstubAllGlobals());

function showcase(position: number, reducedMotion = false) {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: reducedMotion }) });
  const viewport = {
    scrollLeft: position,
    clientWidth: 400,
    scrollWidth: 900,
    scrollTo: vi.fn(),
  };
  const row = {
    parentElement: viewport,
    children: [40, 240, 440, 640].map((left) => ({
      getBoundingClientRect: () => ({ left }),
    })),
  };
  return { row: row as unknown as HTMLElement, viewport };
}

it.each([
  [0, 1, 200],
  [200, -1, 0],
  [400, 1, 500],
  [500, -1, 400],
  [250, 1, 400],
  [250, -1, 200],
  [499.75, 1, 0],
  [0.25, -1, 500],
] as const)(
  'moves from %s in direction %s to %s',
  (position, direction, left) => {
    const { row, viewport } = showcase(position);
    scrollProjects(row, direction);
    expect(viewport.scrollTo).toHaveBeenCalledExactlyOnceWith({
      left,
      behavior: 'smooth',
    });
  }
);

it('respects reduced motion', () => {
  const { row, viewport } = showcase(0, true);
  scrollProjects(row, 1);
  expect(viewport.scrollTo).toHaveBeenCalledExactlyOnceWith({
    left: 200,
    behavior: 'instant',
  });
});

it('leaves an unmounted or fully visible list alone', () => {
  const { row, viewport } = showcase(0);
  viewport.scrollWidth = viewport.clientWidth;
  scrollProjects(undefined, -1);
  scrollProjects(row, 1);
  expect(viewport.scrollTo).not.toHaveBeenCalled();
});
