import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';
import { ColorPicker } from '../src/components/elements/ColorPicker';

it('exposes each color channel even without the palette or hex field', () => {
  const html = renderToStaticMarkup(
    <ColorPicker value="#008040" showInput={false} colors={[]} />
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

it('keeps the hue and opacity gradients opaque for transparent cyan', () => {
  const html = renderToStaticMarkup(<ColorPicker value="#00FFFF00" opacity />);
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
