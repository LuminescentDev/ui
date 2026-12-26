import type { ClassList } from '@qwik.dev/core';

export const Hoverable = {
  onMouseMove$: (e: MouseEvent, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const rotateX = (mouseY / rect.height - 0.5) * -10;
    const rotateY = (mouseX / rect.width - 0.5) * 10;

    el.style.transition = 'transform 0.05s ease-out';
    el.style.transform = `perspective(500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  },
  onMouseLeave$: (_e: MouseEvent, el: HTMLElement) => {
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
