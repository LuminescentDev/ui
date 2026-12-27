import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';
import { Tabs } from '../src';

it('identifies the selected label and keeps auxiliary actions outside tab navigation', () => {
  const values = [
    { name: 'Files', value: 'files' },
    { name: 'Changes', value: 'changes' },
  ];
  const html = renderToStaticMarkup(
    <Tabs
      values={values}
      value={values[1]}
      onPlus={() => {}}
      onDelete={() => {}}
      renderBefore={() => <button type="button">Options</button>}
    />
  );
  expect(html.match(/data-lum-tab=/g)).toHaveLength(2);
  expect(html).toMatch(/aria-pressed="false"[^>]*>Files</);
  expect(html).toMatch(/aria-pressed="true"[^>]*>Changes</);
});
