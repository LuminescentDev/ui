/** @jsxImportSource @qwik.dev/core */
import { renderToString } from '@qwik.dev/core/server';
import { expect, it, vi } from 'vite-plus/test';
import { Sidebar } from '../src/components/elements/Sidebar';

vi.hoisted(() => {
  vi.stubGlobal('qRuntimeQrl', true);
  vi.stubGlobal('__QWIK_MANIFEST__', { mapping: {} });
});

it('supports independent floating and docked sidebars on the same page', async () => {
  const { html } = await renderToString(
    <main>
      <Sidebar id="navigation" floating class="custom">
        <span q:slot="title">Navigation</span>
        Links
      </Sidebar>
      <Sidebar position="right" id="settings">
        Settings
      </Sidebar>
    </main>,
    {
      containerTagName: 'div',
      snapshot: false,
      symbolMapper: (name) => [name, 'test.js'],
    }
  );

  const [left, right] = html.match(/<aside\b[^>]*>/g) ?? [];
  expect(left).toContain('id="navigation"');
  expect(left).toContain('left-2');
  expect(left).toContain('rounded-lum');
  expect(left).toContain('custom');
  expect(left).not.toContain('floating');
  expect(right).toContain('right-0');
  expect(right).toContain('border-l');
  expect(right).toContain('overflow-y-auto');
  expect(html).toContain('Navigation');
  expect(html).toContain('Links');
  expect(html).not.toContain('docs-sidebar');
});
