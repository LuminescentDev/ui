/** @jsxImportSource @qwik.dev/core */
import { renderToString } from '@qwik.dev/core/server';
import { expect, it, vi } from 'vite-plus/test';
import { ColorPicker } from '../src/components/elements/ColorPicker';

vi.hoisted(() => {
  vi.stubGlobal('qRuntimeQrl', true);
  vi.stubGlobal('__QWIK_MANIFEST__', { mapping: {} });
});
vi.mock('~/svg/Shuffle', () => import('../src/svg/Shuffle'));

const options = {
  containerTagName: 'div',
  snapshot: false,
  symbolMapper: (name: string): [string, string] => [name, 'test.js'],
} as const;

it('names the field and buttons and marks the selected color regardless of case', async () => {
  const { html } = await renderToString(
    <ColorPicker value="#abcdef" colors={['#ABCDEF', '#ffffff']} />,
    options
  );
  expect(html).toContain('aria-label="Hex color"');
  expect(html).toContain('aria-label="Randomize color"');
  expect(html).toMatch(
    /<button[^>]*aria-label="Select #ABCDEF"[^>]*aria-pressed="true"/
  );
  expect(html).toMatch(
    /<button[^>]*aria-label="Select #ffffff"[^>]*aria-pressed="false"/
  );
  expect(html).not.toContain('aria-label="Opacity"');
});

it('keeps a keyboard-accessible opacity control when the text field is hidden', async () => {
  const { html } = await renderToString(
    <ColorPicker value="#0000ff80" opacity showInput={false} />,
    options
  );
  const slider = html.match(/<input[^>]*aria-label="Opacity"[^>]*>/)?.[0];
  expect(slider).toContain('type="range"');
  expect(slider).toContain('dir="rtl"');
  expect(slider).toContain('value="50"');
  expect(html).not.toContain('aria-label="Hex color"');
});
