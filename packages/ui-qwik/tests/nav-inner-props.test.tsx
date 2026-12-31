/** @jsxImportSource @qwik.dev/core */
import { renderToString } from '@qwik.dev/core/server';
import { expect, it, vi } from 'vite-plus/test';
import { Nav } from '../src/components/elements/Nav';

// The root test runner renders source files without the Qwik optimizer.
vi.hoisted(() => {
  vi.stubGlobal('qRuntimeQrl', true);
  vi.stubGlobal('__QWIK_MANIFEST__', { mapping: {} });
});
vi.mock('~/svg/Menu', () => import('../src/svg/Menu'));

it.each([false, true])(
  'applies innerProps once to the main bar (floating=%s)',
  async (floating) => {
    const { html } = await renderToString(
      <Nav
        floating={floating}
        innerProps={{
          id: 'main-bar',
          class: 'custom-class',
          style: floating ? 'color:red' : { color: 'red' },
        }}
      >
        <span q:slot="start">Start</span>
        <span q:slot="center">Center</span>
        <span q:slot="end">End</span>
      </Nav>,
      {
        containerTagName: 'div',
        snapshot: false,
        symbolMapper: (name) => [name, 'test.js'],
      }
    );

    expect(html.match(/id="main-bar"/g)).toHaveLength(1);
    expect(html.match(/class="[^"]*custom-class[^"]*"/g)).toHaveLength(1);
    const bar = html.match(/<div[^>]*id="main-bar"[^>]*>/)?.[0];
    expect(bar).toContain('justify-evenly');
    expect(bar).toContain('color:red');
    for (const name of ['Start', 'Center', 'End']) expect(html).toContain(name);
  }
);

it('puts the hamburger links immediately after their trigger in the tab order', async () => {
  const { html } = await renderToString(
    <Nav panelProps={{ id: 'links' }}>
      <a q:slot="hamburger" href="/docs">
        Docs
      </a>
      <button q:slot="mobile" type="button">
        Mobile
      </button>
    </Nav>,
    {
      containerTagName: 'div',
      snapshot: false,
      symbolMapper: (name) => [name, 'test.js'],
    }
  );
  expect(html).toContain('data-lum-dropdown="nav"');
  expect(html).toContain('aria-controls="links"');
  expect(html).toContain('aria-expanded="false"');
  expect(html).toMatch(/<div[^>]*id="links"[^>]* inert/);
  expect(html.indexOf('aria-controls="links"')).toBeLessThan(
    html.indexOf('Docs')
  );
  expect(html.indexOf('Docs')).toBeLessThan(html.indexOf('Mobile'));
});
