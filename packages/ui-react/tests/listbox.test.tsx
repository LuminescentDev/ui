import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';
import { Dropdown, SelectMenu } from '../src';

it('announces a select menu as a listbox and keeps native option buttons', () => {
  const html = renderToStaticMarkup(
    <SelectMenu values={[{ name: 'Option', value: 'one' }]} />
  );
  expect(html).toContain('aria-haspopup="listbox"');
  expect(html).toContain('role="listbox"');
  expect(html).toMatch(/<button[^>]*type="button"[^>]*role="option"/);
});

it('retains generic dropdown semantics and caller overrides', () => {
  const html = renderToStaticMarkup(
    <>
      <Dropdown dropdown="Actions" />
      <Dropdown
        dropdown="Search"
        aria-haspopup="dialog"
        panelProps={{ role: 'dialog' }}
      />
    </>
  );
  expect(html).toContain('aria-haspopup="true"');
  expect(html).toContain('aria-haspopup="dialog"');
});
