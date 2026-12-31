// A navigation trigger sits inside the main bar, while its panel is a sibling
// of that bar. Match the direct panel in this instance, including in shadow DOM.
function getPanel(trigger, root) {
  const id = trigger.getAttribute('aria-controls');
  return Array.from(root?.children ?? []).find((child) => child.id === id);
}

// A hover panel can receive Tab directly, without a preceding trigger click.
// Leave pointer-only hover to CSS and ignore delayed events after focus left.
export function hoverTrigger(panel) {
  if (!panel.querySelector(':focus-visible')) return;
  return Array.from(panel.parentElement?.children ?? []).find(
    (child) => child.getAttribute('aria-controls') === panel.id
  );
}

export function dismissOnEscape(event, trigger, close) {
  if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented)
    return;
  // Allow a second Escape to dismiss the parent, even with nested menus.
  event.preventDefault();
  close();
  trigger?.focus({ preventScroll: true });
}

// Let the browser choose the first invalid control. A passive checkValidity()
// call, a cancelled invalid event, or another invalid field must not move focus.
export function focusInvalidSelect(select) {
  if (select.validity.valid || !select.matches(':focus')) return;
  const trigger = select
    .closest('[data-lum-dropdown]')
    ?.querySelector(':scope > button[aria-controls]');
  if (!trigger || trigger.disabled) return;
  const message = select.validationMessage;
  trigger.focus();
  return message;
}

export function focusListbox(trigger) {
  const panel = getPanel(trigger, trigger.closest('[data-lum-dropdown]'));
  if (panel?.getAttribute('role') !== 'listbox' || !trigger.matches(':focus'))
    return;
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
  const root = trigger.closest('[data-lum-dropdown]');
  const panel = getPanel(trigger, root);
  const nav = root?.dataset.lumDropdown === 'nav';
  const focusScope = nav ? panel : root;
  const ignore = (path) =>
    nav && path.some((el) => el.classList?.contains('nav-ignore-dismiss'));
  const click = (event) => {
    const path = event.composedPath();
    if (path.includes(trigger) || ignore(path)) return;
    const index = path.indexOf(panel);
    if (index !== -1) {
      // A nested dropdown handles its own trigger, options and extra controls.
      const inside = path.slice(0, index);
      if (
        event.defaultPrevented ||
        inside.some((el) => el.dataset?.lumDropdown != null)
      )
        return;
      if (
        panel.getAttribute('role') === 'listbox' &&
        !inside.some((el) => el.dataset?.dismissDropdown === 'true')
      )
        return;
      // Making the focused panel inert would otherwise move focus to <body>.
      if (panel.matches(':focus-within'))
        trigger.focus({ preventScroll: true });
    }
    close();
  };
  const focus = (event) => {
    const path = event.composedPath();
    if (path.includes(trigger) || ignore(path)) return;
    // The fixed mobile bar and other navigation links are outside the menu.
    if (!path.includes(focusScope)) close();
  };
  doc.addEventListener('click', click);
  doc.addEventListener('focusin', focus);
  // While Qwik resumes, focus can leave before these listeners are attached.
  if (
    doc.activeElement !== doc.body &&
    !trigger.matches(':focus') &&
    !focusScope?.matches(':focus-within') &&
    !(nav && doc.activeElement?.closest?.('.nav-ignore-dismiss'))
  )
    close();
  return () => {
    doc.removeEventListener('click', click);
    doc.removeEventListener('focusin', focus);
  };
}
