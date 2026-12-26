import { describe, expect, it } from 'vite-plus/test';
import { getDragPosition as react } from '../packages/ui-react/src/utils/color';
import { getDragPosition as qwik } from '../packages/ui-qwik/src/utils/color';

describe.each([
  ['React', react],
  ['Qwik', qwik],
] as const)('%s color picker drags', (_, getDragPosition) => {
  const track = {
    hasPointerCapture: (id: number) => id === 7,
    getBoundingClientRect: () => ({
      left: 10,
      top: 5,
      width: 400,
      height: 100,
    }),
  };
  const move = {
    type: 'pointermove',
    pointerId: 7,
    isPrimary: true,
    button: -1,
    clientX: 110,
    clientY: 55,
  };

  it('only follows the pointer captured by this track', () => {
    expect(getDragPosition(move, track)).toEqual({ x: 0.25, y: 0.5 });
    expect(getDragPosition({ ...move, pointerId: 8 }, track)).toBeUndefined();
    expect(
      getDragPosition({ ...move, isPrimary: false }, track)
    ).toBeUndefined();
    expect(
      getDragPosition(move, { ...track, hasPointerCapture: () => false })
    ).toBeUndefined();
  });

  it('handles a quick press after capture has already ended', () => {
    const press = { ...move, type: 'pointerdown', pointerId: 8, button: 0 };
    expect(getDragPosition(press, track)).toEqual({ x: 0.25, y: 0.5 });
    expect(getDragPosition({ ...press, button: 2 }, track)).toBeUndefined();
  });

  it('clamps out-of-bounds coordinates and skips collapsed controls', () => {
    expect(
      getDragPosition({ ...move, clientX: 900, clientY: -20 }, track)
    ).toEqual({ x: 1, y: 0 });
    expect(
      getDragPosition(move, {
        ...track,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }),
      })
    ).toBeUndefined();
  });
});
