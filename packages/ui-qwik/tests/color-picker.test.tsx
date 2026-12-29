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

it('exposes each color channel even without the palette or hex field', async () => {
  const { html } = await renderToString(
    <ColorPicker value="#008040" showInput={false} colors={[]} />,
    options
  );
  const sliders = html.match(/<input[^>]*type="range"[^>]*>/g) ?? [];
  expect(sliders).toHaveLength(3);
  for (const [index, label, max, value, direction] of [
    [0, 'Saturation', 100, 100, 'ltr'],
    [1, 'Brightness', 100, 50, 'rtl'],
    [2, 'Hue', 360, 150, 'rtl'],
  ] as const) {
    const slider = sliders[index];
    expect(slider).toContain(`aria-label="${label}"`);
    expect(slider).toContain(
      `aria-valuetext="${value}${label === 'Hue' ? '°' : '%'}"`
    );
    expect(slider).toContain('min="0"');
    expect(slider).toContain(`max="${max}"`);
    expect(slider).toContain(`value="${value}"`);
    expect(slider).toContain(`dir="${direction}"`);
    expect(slider).not.toContain('tabindex="-1"');
    expect(slider).not.toContain('disabled');
    expect(slider).not.toContain('name=');
  }
  expect(html).not.toContain('aria-label="Hex color"');
  expect(html).not.toContain('aria-label="Opacity"');
});

it('keeps the hue and opacity gradients opaque for transparent cyan', async () => {
  const { html } = await renderToString(
    <ColorPicker value="#00FFFF00" opacity />,
    options
  );
  const opacity = html.match(/<input[^>]*aria-label="Opacity"[^>]*>/)?.[0];
  expect(opacity).toContain('type="range"');
  expect(opacity).toContain('value="0"');
  expect(opacity).toContain('dir="rtl"');
  // The app's global touch policy must not cancel a drag on any track.
  expect(html.match(/touch-action:\s*none/g)).toHaveLength(3);
  expect(html).toContain('linear-gradient(to right, #00FFFF, transparent)');
  expect(html).not.toContain(
    'linear-gradient(to right, #00FFFF00, transparent)'
  );
  expect(html).toContain('aria-valuetext="180°"');
});
