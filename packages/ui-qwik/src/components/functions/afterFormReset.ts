export function afterFormReset(
  event: Event,
  field: { readonly form: EventTarget | null },
  restore: () => void
) {
  const form = field.form;
  if (!form || event.target !== form) return;

  // Qwik listens on the document during capture, before the form can cancel.
  setTimeout(() => {
    if (!event.defaultPrevented && field.form === form) restore();
  }, 0);
}
