export function hoverTrigger(panel: HTMLElement): HTMLButtonElement | undefined;
export function dismissOnEscape(
  event: Pick<
    KeyboardEvent,
    'key' | 'isComposing' | 'defaultPrevented' | 'preventDefault'
  >,
  trigger: HTMLButtonElement | null | undefined,
  close: () => void
): void;
export function focusInvalidSelect(
  select: HTMLSelectElement
): string | undefined;
export function focusListbox(trigger: HTMLButtonElement): void;
export function watchDropdown(
  trigger: HTMLButtonElement,
  close: () => void
): () => void;
