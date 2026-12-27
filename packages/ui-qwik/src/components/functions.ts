import type { ClassList } from '@qwik.dev/core';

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

export function getClassObject(list: ClassList): Record<string, boolean> {
  if (!list) return {};
  if (typeof list === 'string') return { [list]: true };

  const classes = new Map<string, boolean>();
  function append(item: ClassList) {
    if (!item) return;
    if (typeof item === 'string') {
      classes.set(item, true);
    } else if (Array.isArray(item)) {
      for (const child of item) append(child);
    } else {
      for (const [name, enabled] of Object.entries(item)) {
        // Qwik includes a class if any entry in the list enables it.
        classes.set(name, Boolean(enabled) || classes.get(name) === true);
      }
    }
  }

  append(list);
  return Object.fromEntries(classes);
}
