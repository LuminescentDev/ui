import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';
import { Dropdown } from '../src';

it('keeps closed click panels out of the tab order', () => {
  const html = renderToStaticMarkup(
    <Dropdown dropdown="Options" panelProps={{ id: 'choices' }}>
      <button>First</button>
    </Dropdown>
  );
  expect(html).toContain('aria-expanded="false"');
  expect(html).toContain('aria-controls="choices"');
  expect(html).toMatch(/<div[^>]*id="choices"[^>]* inert=""/);
});

it('generates a distinct panel ID for each trigger', () => {
  const html = renderToStaticMarkup(
    <>
      <Dropdown dropdown="First" />
      <Dropdown dropdown="Second" />
    </>
  );
  const ids = Array.from(
    html.matchAll(/aria-controls="([^"]+)"/g),
    (match) => match[1]
  );
  expect(new Set(ids).size).toBe(2);
  for (const id of ids) expect(html).toContain(`id="${id}"`);
});

it('keeps hover content reachable until disabled', () => {
  const hover = renderToStaticMarkup(<Dropdown hover dropdown="Hover" />);
  const disabled = renderToStaticMarkup(
    <Dropdown hover disabled dropdown="Hover" />
  );
  expect(hover).not.toContain(' inert=');
  expect(disabled).toContain(' inert=');
});
