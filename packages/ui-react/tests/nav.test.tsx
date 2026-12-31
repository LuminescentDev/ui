import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';
import { Nav } from '../src';

it('links a non-submitting hamburger to its initially inert panel', () => {
  const html = renderToStaticMarkup(
    <Nav
      panelProps={{ id: 'links' }}
      hamburger={<a href="/docs">Docs</a>}
      mobile={<button type="button">Mobile</button>}
    />
  );
  expect(html.indexOf('aria-controls="links"')).toBeLessThan(
    html.indexOf('Docs')
  );
  expect(html.indexOf('Docs')).toBeLessThan(html.indexOf('Mobile'));
  expect(html).toContain('data-lum-dropdown="nav"');
  expect(html).toContain('aria-expanded="false"');
  expect(html).toContain('aria-controls="links"');
  expect(html).toMatch(/<button[^>]*type="button"/);
  expect(html).toMatch(/<div[^>]*id="links"[^>]* inert=""/);
});

it('omits the panel and trigger together when nohamburger is set', () => {
  const html = renderToStaticMarkup(<Nav nohamburger hamburger="Panel" />);
  expect(html).not.toContain('Navigation Menu');
  expect(html).not.toContain('Panel');
});
