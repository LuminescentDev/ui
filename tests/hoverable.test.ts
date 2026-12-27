import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';
import { Hoverable as react } from '../packages/ui-react/src/components/functions/Hoverable';
import { Hoverable as qwik } from '../packages/ui-qwik/src/components/functions';

type ReactMouseEvent = Parameters<typeof react.onMouseMove>[0];

const frames = new Map<number, FrameRequestCallback>();

beforeEach(() => {
  let frame = 0;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(frame, callback);
    return frame++;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
});

afterEach(() => {
  frames.clear();
  vi.unstubAllGlobals();
});

function card(width = 100) {
  const measure = vi.fn(() => ({ width, height: 100, top: 10, left: 20 }));
  const element = {
    isConnected: true,
    style: {},
    getBoundingClientRect: measure,
  };
  return { element: element as unknown as HTMLElement, measure };
}

function paint() {
  const callbacks = [...frames.values()];
  frames.clear();
  for (const callback of callbacks) callback(0);
}

describe.each(['React', 'Qwik'])('%s hover tilt', (framework) => {
  function move(element: HTMLElement, clientX: number, clientY: number) {
    const event = { currentTarget: element, clientX, clientY };
    if (framework === 'React') react.onMouseMove(event as ReactMouseEvent);
    else qwik.onMouseMove$({ clientX, clientY } as MouseEvent, element);
  }

  it('measures once per frame at the latest pointer position', () => {
    const { element, measure } = card();
    for (let i = 0; i <= 100; i++) move(element, 20 + i, 10);
    expect(measure).not.toHaveBeenCalled();
    expect(frames.size).toBe(1);
    paint();
    expect(measure).toHaveBeenCalledOnce();
    expect(element.style.transform).toBe(
      'perspective(500px) rotateX(5deg) rotateY(5deg)'
    );
    move(element, 20, 110);
    paint();
    expect(measure).toHaveBeenCalledTimes(2);
    expect(element.style.transform).toContain('rotateX(-5deg) rotateY(-5deg)');
  });

  it('cancels a pending tilt only for the card being left', () => {
    const first = card();
    const second = card();
    move(first.element, 20, 10);
    move(second.element, 120, 110);
    if (framework === 'React')
      react.onMouseLeave({ currentTarget: first.element } as ReactMouseEvent);
    else qwik.onMouseLeave$({} as MouseEvent, first.element);
    expect(frames.size).toBe(1);
    paint();
    expect(first.measure).not.toHaveBeenCalled();
    expect(first.element.style.transform).toContain(
      'rotateX(0deg) rotateY(0deg)'
    );
    expect(second.element.style.transform).toContain(
      'rotateX(-5deg) rotateY(5deg)'
    );
  });

  it('skips detached and zero-size cards', () => {
    const hidden = card(0);
    const detached = card();
    move(hidden.element, 20, 10);
    move(detached.element, 20, 10);
    Object.defineProperty(detached.element, 'isConnected', { value: false });
    paint();
    expect(hidden.element.style.transform).toBeUndefined();
    expect(detached.measure).not.toHaveBeenCalled();
  });
});
