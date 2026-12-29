/** @jsxImportSource @qwik.dev/core */
import { renderToString } from '@qwik.dev/core/server';
import { expect, it, vi } from 'vite-plus/test';
import { RangeInput } from '../src/components/elements/RangeInput';

// The root test runner renders source files without the Qwik optimizer.
vi.hoisted(() => {
  vi.stubGlobal('qRuntimeQrl', true);
  vi.stubGlobal('__QWIK_MANIFEST__', { mapping: {} });
});

it('keeps the thumb, tooltip and submitted value on the last available step', async () => {
  const { html } = await renderToString(
    <RangeInput min={0} max={10} step={3} value={10} />,
    {
      containerTagName: 'div',
      snapshot: false,
      symbolMapper: (name) => [name, 'test.js'],
    }
  );
  expect(html).toContain('value="9"');
  expect(html).toContain('>9</div>');
  expect(html).toContain('width:90%');
  expect(html).toContain('left:calc(90% - 0.5rem)');
});

it.each([
  [NaN, Infinity, 5, 50],
  [0, 2.5, 1, 40],
  [2, 2, 2, 0],
  [1, 5, 8, 100],
  [0, 10000, 5000, 50],
])(
  'renders a bounded track for %s to %s at %s',
  async (min, max, value, fill) => {
    const { html } = await renderToString(
      <RangeInput min={min} max={max} step={0.5} value={value} />,
      {
        containerTagName: 'div',
        snapshot: false,
        symbolMapper: (name) => [name, 'test.js'],
      }
    );
    expect(html).toContain(`width:${fill}%`);
    expect(html).toContain(`left:calc(${fill}% - 0.5rem)`);
    expect(html.match(/<div\b/g)?.length).toBeLessThan(10);
  }
);
