import { afterEach, expect, it, vi } from 'vite-plus/test';
import {
  dismissOnEscape,
  focusInvalidSelect,
  focusListbox,
  hoverTrigger,
  optionKeys,
  watchDropdown,
} from '../packages/ui/src/dropdown.mjs';

afterEach(() => vi.unstubAllGlobals());

function menu(kind: 'listbox' | 'nav' | 'dropdown' = 'listbox') {
  let focused: object;
  type Records = { removedNodes: object[] }[];
  let notify: ((records: Records) => void) | undefined;
  const pending: Records = [];
  const body = {};
  const doc = new EventTarget();
  Object.defineProperty(doc, 'body', { value: body });
  Object.defineProperty(doc, 'activeElement', { get: () => focused });
  // The tests drive attribute changes directly, including delayed Qwik renders.
  vi.stubGlobal(
    'MutationObserver',
    class {
      constructor(callback: (records: Records) => void) {
        notify = callback;
      }
      observe() {}
      takeRecords() {
        return pending.splice(0);
      }
      disconnect() {
        notify = undefined;
      }
    }
  );
  function makeOption(selected: boolean) {
    const item = {
      dataset: { dismissDropdown: 'true' },
      getAttribute: () => String(selected),
      matches: () => focused === item,
      focus: () => {
        focused = item;
      },
    };
    return item;
  }
  const first = makeOption(false);
  const selected = makeOption(true);
  let options = [first, selected];
  const panel = {
    id: 'choices',
    isConnected: true,
    getAttribute: () => (kind === 'listbox' ? 'listbox' : null),
    inert: true,
    querySelector: () => options.find((item) => item.matches()),
    querySelectorAll: () => options,
    matches: () => focused === first || focused === selected,
  };
  const wrapper = {
    dataset: { lumDropdown: kind === 'nav' ? 'nav' : '' },
    children: [panel],
    matches: () => focused === trigger || panel.matches(),
  };
  const trigger = Object.assign(new EventTarget(), {
    closest: () => wrapper,
    getAttribute: () => panel.id,
    ownerDocument: doc,
    matches: () => focused === trigger,
    focus: () => {
      focused = trigger;
    },
  });
  focused = trigger;
  const ready = () => {
    panel.inert = false;
    notify?.([]);
  };
  const emit = (type: string, path: object[], canceled = false) => {
    const event = new Event(type, { cancelable: true });
    if (canceled) event.preventDefault();
    event.composedPath = () => path as EventTarget[];
    doc.dispatchEvent(event);
  };
  const outside = {};
  const leave = () => {
    focused = outside;
    trigger.dispatchEvent(new Event('blur'));
    emit('focusin', [outside]);
  };
  return {
    trigger: trigger as unknown as HTMLButtonElement,
    first,
    selected,
    panel,
    wrapper,
    outside,
    ready,
    emit,
    leave,
    body,
    blur: (removed: object[] = []) => {
      focused = body;
      emit('focusout', [panel, wrapper]);
      if (removed.length) pending.push({ removedNodes: removed });
    },
    redraw: (rows: typeof options, removed: object[]) => {
      if (removed.includes(focused)) focused = body;
      options = rows;
      notify?.([{ removedNodes: removed }]);
    },
    active: () => focused,
    observing: () => !!notify,
  };
}

it('passes the native validation message to the visible trigger only when the browser focuses the field', () => {
  const trigger = { focus: vi.fn(), disabled: false };
  const field = {
    validity: { valid: false },
    validationMessage: 'Wähle einen Eintrag aus.',
    matches: vi.fn(() => true),
    closest: () => ({ querySelector: () => trigger }),
  };
  const select = field as unknown as HTMLSelectElement;
  expect(focusInvalidSelect(select)).toBe(field.validationMessage);
  expect(field.matches).toHaveBeenCalledWith(':focus');
  expect(trigger.focus).toHaveBeenCalledOnce();

  // Qwik can resume this handler after the user has moved on.
  field.matches.mockReturnValue(false);
  expect(focusInvalidSelect(select)).toBeUndefined();
  field.matches.mockReturnValue(true);
  field.validity.valid = true;
  expect(focusInvalidSelect(select)).toBeUndefined();
  field.validity.valid = false;
  trigger.disabled = true;
  expect(focusInvalidSelect(select)).toBeUndefined();
  expect(trigger.focus).toHaveBeenCalledOnce();
});

it('keeps option keys stable across insertions and distinct for repeated native values', () => {
  const names = [{ value: 0 }, { value: '0' }, { value: '' }, { value: '0:' }];
  const keys = optionKeys(names);
  expect(new Set(keys).size).toBe(keys.length);
  expect(optionKeys([{ value: 'new' }, ...names]).slice(1)).toEqual(keys);
});

it.each([true, false])(
  'restores a moved option and falls back to the selected one after removal (auto close %s)',
  (auto) => {
    const state = menu();
    state.ready();
    state.first.focus();
    const cleanup = watchDropdown(state.trigger, auto ? vi.fn() : undefined);
    state.redraw([state.selected, state.first], [state.first]);
    expect(state.active()).toBe(state.first);
    state.redraw([state.selected], [state.first]);
    expect(state.active()).toBe(state.selected);
    state.emit('focusin', [state.selected, state.panel]);
    state.redraw([], [state.selected]);
    expect(state.active()).toBe(state.trigger);
    cleanup();
    expect(state.observing()).toBe(false);
  }
);

it('ignores a late list update when focus has left or the panel has closed', () => {
  const state = menu();
  state.ready();
  state.first.focus();
  const cleanup = watchDropdown(state.trigger, vi.fn());
  state.leave();
  state.redraw([state.selected], [state.first]);
  expect(state.active()).toBe(state.outside);
  state.selected.focus();
  state.emit('focusin', [state.selected, state.panel]);
  state.panel.inert = true;
  state.redraw([], [state.selected]);
  expect(state.active()).not.toBe(state.trigger);
  cleanup();
});

it('distinguishes a temporary detach from leaving a sticky menu for the page', async () => {
  const state = menu();
  state.ready();
  state.first.focus();
  const cleanup = watchDropdown(state.trigger);
  state.blur([state.first]);
  await Promise.resolve();
  expect(state.active()).toBe(state.first);
  state.blur();
  await Promise.resolve();
  state.redraw([state.selected], [state.first]);
  expect(state.active()).toBe(state.body);
  cleanup();
});

it('waits for the panel to open and prefers the current option', () => {
  const menuState = menu();
  focusListbox(menuState.trigger);
  expect(menuState.active()).toBe(menuState.trigger);
  expect(menuState.observing()).toBe(true);
  menuState.ready();
  expect(menuState.active()).toBe(menuState.selected);
  expect(menuState.observing()).toBe(false);
});

it('falls back to the first available option if the selected one cannot receive focus', () => {
  const state = menu();
  state.ready();
  state.selected.focus = () => {};
  focusListbox(state.trigger);
  expect(state.active()).toBe(state.first);
});

it('cancels pending focus when the user moves away', () => {
  const state = menu();
  focusListbox(state.trigger);
  state.leave();
  expect(state.observing()).toBe(false);
  state.ready();
  expect(state.active()).toBe(state.outside);
});

it('leaves extra controls and canceled clicks alone, then restores focus on selection', () => {
  const state = menu();
  const close = vi.fn();
  const cleanup = watchDropdown(state.trigger, close);
  state.first.focus();
  state.emit('click', [{}, state.panel, state.wrapper]);
  state.emit('click', [state.first, state.panel, state.wrapper], true);
  state.emit('focusin', [state.selected, state.panel, state.wrapper]);
  expect(close).not.toHaveBeenCalled();
  expect(state.active()).toBe(state.first);
  state.emit('click', [state.first, state.panel, state.wrapper]);
  expect(close).toHaveBeenCalledOnce();
  expect(state.active()).toBe(state.trigger);
  cleanup();
  state.leave();
  state.emit('click', [state.outside]);
  expect(close).toHaveBeenCalledOnce();
});

it.each(['before', 'after'])(
  'closes when focus leaves %s listeners attach',
  (when) => {
    const state = menu();
    const close = vi.fn();
    if (when === 'before') state.leave();
    const cleanup = watchDropdown(state.trigger, close);
    if (when === 'after') state.leave();
    expect(close).toHaveBeenCalledOnce();
    expect(state.active()).toBe(state.outside);
    cleanup();
  }
);

it.each(['nav', 'dropdown'] as const)(
  'handles clicks, child menus and focus leaving a %s',
  (kind) => {
    const state = menu(kind);
    const close = vi.fn();
    const cleanup = watchDropdown(state.trigger, close);
    state.first.focus();
    const child = { dataset: { lumDropdown: '' } };
    const inside = [state.panel, state.wrapper];
    state.emit('focusin', [state.first, ...inside]);
    state.emit('click', [state.trigger, state.wrapper]);
    state.emit('click', [state.first, child, ...inside]);
    state.emit('click', [state.first, ...inside], true);
    expect(close).not.toHaveBeenCalled();
    expect(state.active()).toBe(state.first);
    state.emit('click', [state.first, ...inside]);
    expect(close).toHaveBeenCalledOnce();
    expect(state.active()).toBe(state.trigger);
    state.leave();
    expect(close).toHaveBeenCalledTimes(2);
    expect(state.active()).toBe(state.outside);
    cleanup();
    state.emit('click', [state.outside]);
    state.emit('focusin', [state.outside]);
    expect(close).toHaveBeenCalledTimes(2);
  }
);

it('honors nav-ignore-dismiss and closes when focus reaches the mobile bar', () => {
  const state = menu('nav');
  const close = vi.fn();
  const cleanup = watchDropdown(state.trigger, close);
  const keep = {
    classList: { contains: (name: string) => name === 'nav-ignore-dismiss' },
  };
  state.emit('click', [state.first, keep, state.panel, state.wrapper]);
  state.emit('focusin', [state.trigger, state.wrapper]);
  expect(close).not.toHaveBeenCalled();
  state.emit('focusin', [{}, state.wrapper]);
  expect(close).toHaveBeenCalledOnce();
  cleanup();
});

it('only lets the innermost open panel consume Escape and restore focus', () => {
  const inner = menu('dropdown');
  const outer = menu('nav');
  const closeChild = vi.fn();
  const closeParent = vi.fn();
  const escape = Object.assign(new Event('keydown', { cancelable: true }), {
    key: 'Escape',
    isComposing: false,
  });
  inner.first.focus();
  dismissOnEscape(escape, inner.trigger, closeChild);
  dismissOnEscape(escape, outer.trigger, closeParent);
  expect(inner.active()).toBe(inner.trigger);
  expect(closeChild).toHaveBeenCalledOnce();
  expect(closeParent).not.toHaveBeenCalled();
});

it.each([
  ['Escape', true],
  ['Tab', false],
] as const)('leaves %s (composing=%s) alone', (key, isComposing) => {
  const state = menu();
  const close = vi.fn();
  const event = Object.assign(new Event('keydown', { cancelable: true }), {
    key,
    isComposing,
  });
  state.first.focus();
  dismissOnEscape(event, state.trigger, close);
  expect(close).not.toHaveBeenCalled();
  expect(state.active()).toBe(state.first);
  expect(event.defaultPrevented).toBe(false);
});

it('associates a keyboard-focused hover panel with its own trigger only', () => {
  const menuState = menu('dropdown');
  const other = { getAttribute: () => 'other' };
  const panel = {
    id: menuState.panel.id,
    parentElement: { children: [other, menuState.trigger] },
    querySelector: (selector: string) =>
      selector === ':focus-visible' && menuState.active() === menuState.first
        ? menuState.first
        : null,
  };
  const element = panel as unknown as HTMLElement;
  expect(hoverTrigger(element)).toBeUndefined();
  menuState.first.focus();
  expect(hoverTrigger(element)).toBe(menuState.trigger);
  menuState.leave();
  expect(hoverTrigger(element)).toBeUndefined();
});
