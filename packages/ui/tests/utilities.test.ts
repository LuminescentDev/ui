/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { compile } from 'tailwindcss';
import { expect, it } from 'vite-plus/test';

const require = createRequire(import.meta.url);
const stylesheet = (name: string) =>
  readFileSync(require.resolve(name), 'utf8');
const source = [
  stylesheet('tailwindcss/theme.css'),
  stylesheet('@luminescent/ui'),
  '@tailwind utilities;',
].join('\n');

it('compiles the public classes and optional Markdown stylesheet together', async () => {
  const compiler = await compile(
    source + '\n' + stylesheet('@luminescent/ui/formatting')
  );
  const classes = ['lum-card', 'lum-btn', 'lum-input', 'lum-bg-lum-accent/75'];
  const css = compiler.build(classes);
  for (const name of classes) {
    expect(css).toContain(`.${name.replace('/', '\\/')} {`);
  }
  expect(css).toContain('blockquote {');
  expect(css).not.toContain('@apply');
});

it('keeps a circular fallback and the configurable superellipse calculation', async () => {
  const compiler = await compile(source);
  const css = compiler.build(['rounded-lum']).replace(/\s+/g, ' ');
  expect(css).toContain(
    '--lum-adjusted-radius: var(--lum-border-radius); @supports'
  );
  expect(css).toContain(
    'corner-shape: superellipse(var(--lum-border-superellipse))'
  );
  expect(css).toContain(
    '--lum-superellipse-n: pow(2, var(--lum-border-superellipse))'
  );
  expect(css).toContain(
    '--lum-border-superellipse-radius-multiplier, (1 - pow(0.5, 1 / 2)) / (1 - pow(0.5, 1 / var(--lum-superellipse-n)))'
  );
  expect(css).toContain('border-radius: var(--lum-adjusted-radius)');
});

it.each([
  ['t', 'top-left', 'top-right'],
  ['b', 'bottom-left', 'bottom-right'],
  ['l', 'top-left', 'bottom-left'],
  ['r', 'top-right', 'bottom-right'],
  ['s', 'start-start', 'end-start'],
  ['e', 'start-end', 'end-end'],
  ['tl', 'top-left'],
  ['tr', 'top-right'],
  ['bl', 'bottom-left'],
  ['br', 'bottom-right'],
  ['ss', 'start-start'],
  ['se', 'start-end'],
  ['es', 'end-start'],
  ['ee', 'end-end'],
])(
  'rounds only the intended corners for rounded-lum-%s',
  async (side, ...corners) => {
    const compiler = await compile(source);
    const css = compiler.build([
      `rounded-lum-${side}`,
      `rounded-lum-${side}-2`,
    ]);
    const declarations = [
      ...css.matchAll(/border-([a-z-]+)-radius:\s*([^;]+);/g),
    ];
    expect(declarations).toHaveLength(corners.length * 2);
    for (const corner of corners) {
      const values = declarations
        .filter((match) => match[1] === corner)
        .map((match) => match[2]);
      expect(values).toContain('var(--lum-adjusted-radius)');
      expect(values).toContainEqual(
        expect.stringMatching(
          /max\(\s*0px,.*var\(--lum-adjusted-radius\).*var\(--spacing\) \* 2/s
        )
      );
    }
  }
);
