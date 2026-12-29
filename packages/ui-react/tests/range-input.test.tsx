import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';
import { RangeInput } from '../src';

it.each([
  [NaN, Infinity, 5, 5, 50],
  [2, 2, 2, 2, 0],
  [5, 1, 3, 5, 0],
  [-5, 5, -10, -5, 0],
  [-5, 5, 8, 5, 100],
  [-5, 5, 0, 0, 50],
])('keeps %s to %s in bounds at %s', (min, max, value, expected, fill) => {
  const html = renderToStaticMarkup(
    <RangeInput min={min} max={max} value={value} />
  );
  expect(html).toContain(`value="${expected}"`);
  expect(html).toContain(`width:${fill}%`);
  expect(html).toContain(`left:calc(${fill}% - 0.5rem)`);
});

it('uses the fractional step for tick spacing and honors defaultValue', () => {
  const html = renderToStaticMarkup(
    <RangeInput max={2.5} step={0.5} defaultValue={1} />
  );
  expect(html).toContain('background-size:20% 100%');
  expect(html).toContain('width:40%');
});

it('keeps markup bounded for large ranges and omits ticks for any step', () => {
  const large = renderToStaticMarkup(<RangeInput max={10000} />);
  expect(large.length).toBeLessThan(2000);
  expect(renderToStaticMarkup(<RangeInput step="any" />)).not.toContain(
    'background-size'
  );
});

it('keeps the thumb, tooltip and submitted value on the last available step', () => {
  const html = renderToStaticMarkup(
    <RangeInput min={0} max={10} step={3} defaultValue={10} />
  );
  expect(html).toContain('value="9"');
  expect(html).toContain('>9</div>');
  expect(html).toContain('width:90%');
  expect(html).toContain('left:calc(90% - 0.5rem)');
});
