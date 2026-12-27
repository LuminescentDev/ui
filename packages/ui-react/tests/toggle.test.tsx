import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';
import { Toggle } from '../src';

it('pairs each label with its own checkbox without requiring explicit IDs', () => {
  const html = renderToStaticMarkup(
    <>
      <Toggle>Notifications</Toggle>
      <Toggle checkbox>{0}</Toggle>
    </>
  );
  const ids = Array.from(
    html.matchAll(/<input[^>]* id="([^"]+)"/g),
    (match) => match[1]
  );
  expect(new Set(ids).size).toBe(2);
  expect(html).toContain(`for="${ids[0]}"`);
  expect(html).toContain(`for="${ids[1]}"`);
  expect(html).toContain('>0</label>');
});

it('keeps an explicit field ID and native disabled state', () => {
  const html = renderToStaticMarkup(
    <Toggle id="sound" disabled>
      Sound
    </Toggle>
  );
  expect(html).toContain('id="sound"');
  expect(html).toContain('for="sound"');
  expect(html).toContain('disabled=""');
});
