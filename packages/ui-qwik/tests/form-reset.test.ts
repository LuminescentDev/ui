import { expect, it, vi } from 'vite-plus/test';
import { afterFormReset } from '../src/components/functions/afterFormReset';

it('restores only fields still associated with an uncanceled reset', async () => {
  const form = new EventTarget();
  const other = new EventTarget();
  const field = { form };
  const restore = vi.fn();
  const reset = (event: Event) => afterFormReset(event, field, restore);
  form.addEventListener('reset', reset);
  other.addEventListener('reset', reset);

  other.dispatchEvent(new Event('reset'));
  form.addEventListener('reset', (event) => event.preventDefault(), {
    once: true,
  });
  form.dispatchEvent(new Event('reset', { cancelable: true }));
  form.dispatchEvent(new Event('reset'));
  expect(restore).not.toHaveBeenCalled();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(restore).toHaveBeenCalledOnce();

  form.dispatchEvent(new Event('reset'));
  field.form = other;
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(restore).toHaveBeenCalledOnce();
});
