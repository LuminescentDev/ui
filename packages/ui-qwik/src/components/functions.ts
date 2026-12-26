import { ClassList } from '@qwik.dev/core';

const pending = new WeakMap<
  HTMLElement,
  { x: number; y: number; frame: number }
>();

export const Hoverable = {
  onMouseMove$: (e: MouseEvent, el: HTMLElement) => {
    const { clientX, clientY } = e;
    const previous = pending.get(el);
    if (previous) {
      previous.x = clientX;
      previous.y = clientY;
      return;
    }

    const point = { x: clientX, y: clientY, frame: 0 };
    pending.set(el, point);
    point.frame = requestAnimationFrame(() => {
      pending.delete(el);
      if (!el.isConnected) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const rotateX = ((point.y - rect.top) / rect.height - 0.5) * -10;
      const rotateY = ((point.x - rect.left) / rect.width - 0.5) * 10;
      el.style.transition = 'transform 0.05s ease-out';
      el.style.transform = `perspective(500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
  },
  onMouseLeave$: (_e: MouseEvent, el: HTMLElement) => {
    const point = pending.get(el);
    if (point) {
      cancelAnimationFrame(point.frame);
      pending.delete(el);
    }
    el.style.transition = 'transform 0.3s ease-out';
    el.style.transform = 'perspective(500px) rotateX(0deg) rotateY(0deg)';
  },
} as const;

export function getClassObject(Class: ClassList): Record<string, boolean> {
  return typeof Class === 'string'
    ? { [Class]: true }
    : Array.isArray(Class)
      ? (Object.fromEntries(Class.map((c) => [c, true])) as Record<
          string,
          true
        >)
      : (Class as Record<string, boolean>);
}
