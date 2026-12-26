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
