import { afterEach, expect, it, vi } from 'vite-plus/test';
import { onFormReset } from '../src/components/functions/onFormReset';

afterEach(() => {
  vi.useRealTimers();
});

it('reads the value after the browser finishes a native reset', async () => {
  vi.useFakeTimers();
  const form = new EventTarget();
  let value = 9;
  const sync = vi.fn(() => value);
  const cleanup = onFormReset(form, sync);
  form.dispatchEvent(new Event('reset'));
  // A trusted click can run microtasks between listeners and the default action.
  await Promise.resolve();
  expect(sync).not.toHaveBeenCalled();
  value = 0;
  vi.runAllTimers();
  expect(sync).toHaveBeenCalledOnce();
  expect(sync).toHaveReturnedWith(0);
  cleanup?.();
});

it('respects cancellation, including a later listener in the same event', () => {
  vi.useFakeTimers();
  const form = new EventTarget();
  const sync = vi.fn();
  const cleanup = onFormReset(form, sync);
  form.addEventListener('reset', (event) => event.preventDefault(), {
    once: true,
  });
  form.dispatchEvent(new Event('reset', { cancelable: true }));
  vi.runAllTimers();
  expect(sync).not.toHaveBeenCalled();
  form.dispatchEvent(new Event('reset'));
  form.addEventListener('reset', (event) => event.preventDefault(), {
    once: true,
  });
  form.dispatchEvent(new Event('reset', { cancelable: true }));
  vi.runAllTimers();
  expect(sync).toHaveBeenCalledOnce();
  cleanup?.();
});

it('stops pending and future updates after cleanup', async () => {
  vi.useFakeTimers();
  const form = new EventTarget();
  const sync = vi.fn();
  const cleanup = onFormReset(form, sync);
  form.dispatchEvent(new Event('reset'));
  cleanup?.();
  form.dispatchEvent(new Event('reset'));
  await Promise.resolve();
  vi.runAllTimers();
  expect(sync).not.toHaveBeenCalled();
  expect(onFormReset(null, sync)).toBeUndefined();
});
