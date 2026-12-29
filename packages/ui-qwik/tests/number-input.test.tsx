/** @jsxImportSource @qwik.dev/core */
import { renderToString } from '@qwik.dev/core/server';
import { expect, it, vi } from 'vite-plus/test';
import { NumberInput } from '../src/components/elements/NumberInput';

// The root test runner renders source files without the Qwik optimizer.
vi.hoisted(() => {
  vi.stubGlobal('qRuntimeQrl', true);
  vi.stubGlobal('__QWIK_MANIFEST__', { mapping: {} });
});

it.each([
  { min: 0, max: 0 },
  { disabled: true },
  { readOnly: true },
  { btnProps: { disabled: true } },
])('disables both steppers for %o', async (props) => {
  const { html } = await renderToString(
    <NumberInput input value={0} {...props} />,
    {
      containerTagName: 'div',
      snapshot: false,
      symbolMapper: (name) => [name, 'test.js'],
    }
  );
  expect(html.match(/<button[^>]* disabled\b/g)).toHaveLength(2);
});

it.each([
  { min: 0, max: 10, step: 3, value: 9 },
  { min: -0.2, max: 0.35, step: 0.1, value: 0.3 },
  { min: 0, max: 3e-7, step: 2e-7, value: 2e-7 },
  { min: -1, max: 0, step: 0.75, value: -0.25 },
  { max: 10, step: 3, value: 8 },
])('stops at the last available step for %o', async (bounds) => {
  const field = <NumberInput input {...bounds} btnProps={{ type: 'submit' }} />;
  const { html } = await renderToString(field, {
    containerTagName: 'div',
    snapshot: false,
    symbolMapper: (name) => [name, 'test.js'],
  });
  const buttons = html.match(/<button\b[^>]*>/g) ?? [];
  expect(buttons).toHaveLength(2);
  expect(buttons[0]).not.toMatch(/\bdisabled\b/);
  expect(buttons[1]).toMatch(/\bdisabled\b/);
  for (const button of buttons) expect(button).toContain('type="button"');
  expect(html).not.toContain('preventdefault:wheel');
});
