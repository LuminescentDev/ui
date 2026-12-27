import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';
import { Sidebar } from '../src';

it('keeps the docked sidebar flush on the left by default', () => {
  const html = renderToStaticMarkup(
    <Sidebar id="links" title="Navigation">
      Links
    </Sidebar>
  );
  expect(html).toContain('left-0');
  expect(html).toContain('border-r');
  expect(html).toContain('rounded-none');
  expect(html).toContain('id="links"');
  expect(html).not.toContain('docs-sidebar');
});

it('insets the floating sidebar on the right and keeps custom props', () => {
  const html = renderToStaticMarkup(
    <Sidebar floating position="right" className="custom" aria-label="Options">
      Settings
    </Sidebar>
  );
  expect(html).toContain('right-2');
  expect(html).toContain('rounded-lum');
  expect(html).toContain('overflow-y-auto');
  expect(html).not.toContain('rounded-none');
  expect(html).not.toContain('floating');
  expect(html).toContain('custom');
  expect(html).toContain('aria-label="Options"');
  expect(html).toContain('Settings');
});
