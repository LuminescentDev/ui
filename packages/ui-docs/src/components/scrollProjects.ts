export function scrollProjects(
  row: HTMLElement | undefined,
  direction: -1 | 1
) {
  const viewport = row?.parentElement;
  if (!row || !viewport || row.children.length < 2) return;

  const end = viewport.scrollWidth - viewport.clientWidth;
  if (end <= 1) return;

  const step =
    row.children[1].getBoundingClientRect().left -
    row.children[0].getBoundingClientRect().left;
  if (step <= 0) return;

  const position = viewport.scrollLeft;
  // Scroll positions can be fractional, while scrollWidth is rounded.
  let left: number;
  if (direction === 1) {
    const next = Math.floor((position + 1) / step) + 1;
    left = position >= end - 1 ? 0 : Math.min(next * step, end);
  } else {
    const previous = Math.ceil((position - 1) / step) - 1;
    left = position <= 1 ? end : Math.max(previous * step, 0);
  }

  viewport.scrollTo({
    left,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth',
  });
}
