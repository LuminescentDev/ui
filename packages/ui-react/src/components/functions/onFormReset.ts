export function onFormReset(form: EventTarget | null, restore: () => void) {
  if (!form) return;

  // A trusted reset may run microtasks between event listeners, before the
  // browser resets the fields or a later listener cancels the event.
  let active = true;
  const handleReset = (event: Event) => {
    setTimeout(() => {
      if (active && !event.defaultPrevented) restore();
    }, 0);
  };
  form.addEventListener('reset', handleReset);
  return () => {
    active = false;
    form.removeEventListener('reset', handleReset);
  };
}
