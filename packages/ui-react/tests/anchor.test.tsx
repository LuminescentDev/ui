import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';
import { Anchor } from '../src';

it('names the section link and points it to the child heading', () => {
  const html = renderToStaticMarkup(
    <Anchor id="usage">
      <h2 id="usage">Usage</h2>
    </Anchor>
  );
  expect(html).toContain('href="#usage"');
  expect(html).toContain('aria-label="Link to usage"');
  expect(html.match(/id="usage"/g)).toHaveLength(1);
});

it('leaves headings without a destination unlinked', () => {
  const html = renderToStaticMarkup(<Anchor>Unlinked</Anchor>);
  expect(html).toContain('Unlinked');
  expect(html).not.toContain('<a ');
});
