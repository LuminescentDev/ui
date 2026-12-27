/** @jsxImportSource @qwik.dev/core */
import { renderToString } from '@qwik.dev/core/server';
import { expect, it, vi } from 'vite-plus/test';
import { Birdflop } from '../src/components/Birdflop';
import { Purpur } from '../src/components/Purpur';

vi.hoisted(() => {
  vi.stubGlobal('qRuntimeQrl', true);
  vi.stubGlobal('__QWIK_MANIFEST__', { mapping: {} });
});

const options = {
  containerTagName: 'div',
  snapshot: false,
  symbolMapper: (name: string): [string, string] => [name, 'test.js'],
} as const;

it('keeps clip paths and gradients local to each instance', async () => {
  const colors = ['#abc', 'rgb(0 0 0)', '#fff'];
  const { html } = await renderToString(
    <main>
      <Birdflop fillGradient={colors} />
      <Birdflop fillGradient={colors} />
      <Purpur />
      <Purpur />
    </main>,
    options
  );
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  expect(new Set(ids).size).toBe(ids.length);
  const icons = html.match(/<svg\b.*?<\/svg>/gs) ?? [];
  expect(icons).toHaveLength(4);
  for (const icon of icons.slice(0, 2)) {
    const urls = [...icon.matchAll(/url\(#([^#\s)]+)\)/g)];
    expect(urls).toHaveLength(2);
    for (const [, id] of urls) expect(icon).toContain(`id="${id}"`);
    expect(icon).toContain('offset="0.5"');
  }
});

it('renders empty and single-stop gradients as solid fills', async () => {
  const { html } = await renderToString(
    <main>
      <Birdflop fillGradient={[]} />
      <Birdflop fillGradient={['#345678']} />
    </main>,
    options
  );
  expect(html).not.toContain('NaN');
  expect(html).not.toContain('<linearGradient');
  expect(html).toContain('fill="#345678"');
  expect(html).toContain('fill="currentColor"');
});
