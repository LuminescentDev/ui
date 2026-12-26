/** @jsxImportSource @qwik.dev/core */
import { $ } from '@qwik.dev/core';
import { renderToString } from '@qwik.dev/core/server';
import { expect, it, vi } from 'vite-plus/test';
import { Tabs } from '../src/components/elements/Tabs';

// The root test runner renders source files without the Qwik optimizer.
vi.hoisted(() => {
  vi.stubGlobal('qRuntimeQrl', true);
  vi.stubGlobal('__QWIK_MANIFEST__', { mapping: {} });
});

vi.mock('~/svg/Plus', () => import('../src/svg/Plus'));
vi.mock('~/svg/X', () => import('../src/svg/X'));

it('keeps tab selection, deletion and addition from submitting a form', async () => {
  const { html } = await renderToString(
    <form>
      <Tabs
        values={[
          { name: 'First', value: 'first', permanent: true },
          { name: 'Second', value: 'second' },
        ]}
        onPlus$={$(() => {})}
        onDelete$={$(() => {})}
      />
    </form>,
    {
      containerTagName: 'div',
      snapshot: false,
      symbolMapper: (name) => [name, 'test.js'],
    }
  );

  const buttons = html.match(/<button\b[^>]*>/g) ?? [];
  expect(buttons).toHaveLength(4);
  for (const button of buttons) expect(button).toContain('type="button"');
  expect(html).not.toContain('Delete First');
  expect(html).toContain('Delete Second');
});
