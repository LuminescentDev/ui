export function onFormReset(form: EventTarget | null, restore: () => void) {
  if (!form) return;

  // The browser resets the controls after dispatching the cancelable event.
  const handleReset = (event: Event) => {
    queueMicrotask(() => {
      if (!event.defaultPrevented) restore();
    });
  };
  form.addEventListener('reset', handleReset);
  return () => form.removeEventListener('reset', handleReset);
}
