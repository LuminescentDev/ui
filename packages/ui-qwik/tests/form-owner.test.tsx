/** @jsxImportSource @qwik.dev/core */
import { renderToString } from '@qwik.dev/core/server';
import { expect, it, vi } from 'vite-plus/test';
import { NumberInput } from '../src/components/elements/NumberInput';
import { SelectMenu } from '../src/components/elements/SelectMenu';
import { Toggle } from '../src/components/elements/Toggle';
import { RangeInput } from '../src/components/elements/RangeInput';

// The root test runner renders source files without the Qwik optimizer.
vi.hoisted(() => {
  vi.stubGlobal('qRuntimeQrl', true);
  vi.stubGlobal('__QWIK_MANIFEST__', { mapping: {} });
});

it('links each field to a form outside its component', async () => {
  const { html } = await renderToString(
    <div>
      <form id="options" />
      <NumberInput input form="options" name="quantity" />
      <RangeInput form="options" name="amount" />
      <Toggle form="options" name="enabled">
        Enabled
      </Toggle>
      <SelectMenu
        form="options"
        name="choice"
        values={[{ name: 'One', value: 1 }]}
      />
    </div>,
    {
      containerTagName: 'div',
      snapshot: false,
      symbolMapper: (name) => [name, 'test.js'],
    }
  );
  const controls = html.match(/<(?:input|select)\b[^>]*>/g) ?? [];
  expect(controls).toHaveLength(4);
  for (const field of controls) expect(field).toContain('form="options"');
});
