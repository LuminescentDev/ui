import { afterEach, expect, it, vi } from 'vite-plus/test';
import { focusListbox, watchDropdown } from '../packages/ui/src/dropdown.mjs';

afterEach(() => vi.unstubAllGlobals());

function menu() {
  let focused: object;
  let notify: (() => void) | undefined;
  const doc = new EventTarget();
  Object.defineProperty(doc, 'activeElement', { get: () => focused });
  // The tests drive attribute changes directly, including delayed Qwik renders.
  vi.stubGlobal(
    'MutationObserver',
    class {
      constructor(callback: () => void) {
        notify = callback;
      }
      observe() {}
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
  const panel = {
    id: 'choices',
    inert: true,
    querySelectorAll: () => [first, selected],
    matches: () => focused === first || focused === selected,
  };
  const wrapper = {
    querySelector: () => panel,
    matches: () => focused === trigger || panel.matches(),
  };
  const trigger = Object.assign(new EventTarget(), {
    parentElement: wrapper,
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
    notify?.();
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
    active: () => focused,
    observing: () => !!notify,
  };
}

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
