import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';
import { SelectMenu } from '../src';

const values = [
  { name: 'One', value: 1 },
  { name: 'Zero', value: 0 },
];

it.each([
  [{}, '1', 'One'],
  [{ defaultValue: 0 }, '0', 'Zero'],
  [{ selectProps: { defaultValue: '0' } }, '0', 'Zero'],
  [{ value: 'missing' }, '1', 'One'],
])(
  'keeps the label, native field and selected option in sync for %o',
  (props, expected, label) => {
    const html = renderToStaticMarkup(
      <SelectMenu name="choice" values={values} {...props} />
    );
    expect(html).toMatch(/<select[^>]*name="choice"/);
    expect(html).toContain(`<option value="${expected}" selected=""`);
    expect(html.match(/<button[^>]*aria-selected="true"/g)).toHaveLength(1);
    expect(html.split('aria-haspopup')[1].split('</button>')[0]).toContain(
      label
    );
  }
);

it('disables the native field and every button together', () => {
  const html = renderToStaticMarkup(
    <SelectMenu values={values} selectProps={{ disabled: true }} />
  );
  expect(html.match(/<(?:button|select)[^>]* disabled\b/g)).toHaveLength(4);
});

it('marks only one option when native values stringify identically', () => {
  const html = renderToStaticMarkup(
    <SelectMenu
      values={[
        { name: 'Number', value: 1 },
        { name: 'String', value: '1' },
      ]}
    />
  );
  expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
});

it('renders a numeric zero label without appending the fallback', () => {
  const html = renderToStaticMarkup(
    <SelectMenu values={[{ name: 0, value: 0 }]}>Fallback</SelectMenu>
  );
  expect(html).not.toContain('Fallback');
  const empty = renderToStaticMarkup(
    <SelectMenu values={[{ name: '', value: 0 }]}>Fallback</SelectMenu>
  );
  expect(empty).toContain('Fallback');
});
