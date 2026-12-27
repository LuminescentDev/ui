/** @jsxImportSource @qwik.dev/core */
import { renderToString } from '@qwik.dev/core/server';
import { expect, it, vi } from 'vite-plus/test';
import { NumberInput } from '../src/components/elements/NumberInput';

vi.hoisted(() => {
  vi.stubGlobal('qRuntimeQrl', true);
  vi.stubGlobal('__QWIK_MANIFEST__', { mapping: {} });
});

it('only hides the native spinner on the field with custom steppers', async () => {
  const { html } = await renderToString(
    <div>
      <input type="number" id="native" />
      <NumberInput input id="managed" class="custom" />
    </div>,
    {
      containerTagName: 'div',
      snapshot: false,
      symbolMapper: (name) => [name, 'test.js'],
    }
  );

  const fields = html.match(/<input\b[^>]*>/g);
  expect(fields).toHaveLength(2);
  expect(fields?.[0]).not.toContain('lum-number-input');
  expect(fields?.[1]).toContain('lum-number-input');
  expect(fields?.[1]).toContain('custom');
  expect(html).toContain('.lum-number-input::-webkit-inner-spin-button');
  expect(html).toMatch(/\.lum-number-input\s*\{\s*-moz-appearance:/);
});
