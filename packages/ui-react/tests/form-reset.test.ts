import { expect, it, vi } from 'vite-plus/test';
import { onFormReset } from '../src/components/functions/onFormReset';

it('syncs after a native reset, respecting cancellation and cleanup', async () => {
  const form = new EventTarget();
  const sync = vi.fn();
  const cleanup = onFormReset(form, sync);
  form.dispatchEvent(new Event('reset'));
  expect(sync).not.toHaveBeenCalled();
  await Promise.resolve();
  expect(sync).toHaveBeenCalledOnce();

  form.addEventListener('reset', (event) => event.preventDefault(), {
    once: true,
  });
  form.dispatchEvent(new Event('reset', { cancelable: true }));
  await Promise.resolve();
  cleanup?.();
  form.dispatchEvent(new Event('reset'));
  await Promise.resolve();
  expect(sync).toHaveBeenCalledOnce();
});
