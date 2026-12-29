function getListbox(trigger) {
  const id = trigger.getAttribute('aria-controls');
  const panel = trigger.parentElement?.querySelector(
    ':scope > [role="listbox"]'
  );
  return panel?.id === id ? panel : null;
}

export function focusListbox(trigger) {
  const panel = getListbox(trigger);
  if (!panel || !trigger.matches(':focus')) return;
  const focus = () => {
    if (panel.inert || !trigger.matches(':focus')) return;
    const options = Array.from(
      panel.querySelectorAll(
        ':scope > button[role="option"]:not(:disabled, [hidden], [inert], [aria-hidden="true"], [aria-disabled="true"])'
      )
    );
    const selected = options.find(
      (option) => option.getAttribute('aria-selected') === 'true'
    );
    selected?.focus();
    if (selected?.matches(':focus')) return;
    for (const option of options) {
      option.focus();
      if (option.matches(':focus')) return;
    }
  };
  if (!panel.inert) return focus();

  // A lazy render can outlast a frame. Wait for the actual panel to open,
  // and cancel if the user has already moved to another control.
  const observer = new MutationObserver(() => {
    cleanup();
    focus();
  });
  function cleanup() {
    observer.disconnect();
    trigger.removeEventListener('blur', cleanup);
  }
  observer.observe(panel, { attributes: true, attributeFilter: ['inert'] });
  trigger.addEventListener('blur', cleanup);
}

export function watchDropdown(trigger, close) {
  const doc = trigger.ownerDocument;
  const panel = getListbox(trigger);
  const click = (event) => {
    const path = event.composedPath();
    const dismiss = path.some((el) => el.dataset?.dismissDropdown === 'true');
    if (panel && path.includes(panel)) {
      // The list may also contain a search field or caller-supplied controls.
      if (!dismiss || event.defaultPrevented) return;
      if (panel.matches(':focus-within'))
        trigger.focus({ preventScroll: true });
    }
    if (!path.includes(trigger) || dismiss) close();
  };
  const focus = (event) => {
    if (!event.composedPath().includes(trigger.parentElement)) close();
  };
  doc.addEventListener('click', click);
  if (panel) {
    doc.addEventListener('focusin', focus);
    // While Qwik resumes, focus can leave before this listener is attached.
    if (
      doc.activeElement !== doc.body &&
      !trigger.parentElement?.matches(':focus-within')
    )
      close();
  }
  return () => {
    doc.removeEventListener('click', click);
    if (panel) doc.removeEventListener('focusin', focus);
  };
}
