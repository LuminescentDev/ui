import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';
import { NumberInput } from '../src';

it.each([
  {},
  { input: true, disabled: true },
  { input: true, readOnly: true },
  { input: true, btnProps: { disabled: true } },
  { input: true, min: 0, max: 0 },
])('disables unavailable steppers for %o', (props) => {
  const html = renderToStaticMarkup(<NumberInput {...props} />);
  expect(html.match(/<button[^>]* disabled\b/g)).toHaveLength(2);
});

it('keeps a custom action available without an input', () => {
  const html = renderToStaticMarkup(<NumberInput onIncrement={() => {}} />);
  expect(html).toMatch(/<button[^>]*data-action="decrement"[^>]*disabled/);
  expect(html).not.toMatch(/<button[^>]*data-action="increment"[^>]*disabled/);
});

it('uses the initial uncontrolled value for the bounds', () => {
  const html = renderToStaticMarkup(
    <NumberInput input defaultValue={2} max={2} />
  );
  expect(html).toContain('value="2"');
  expect(html).toMatch(/<button[^>]*data-action="increment"[^>]*disabled/);
});

it('does not treat an empty initial field as zero at a bound', () => {
  const html = renderToStaticMarkup(
    <NumberInput input defaultValue="" min={0} />
  );
  expect(html).not.toMatch(/<button[^>]*disabled/);
});

it.each([
  { min: 0, max: 10, step: 3, value: 9 },
  { min: -0.2, max: 0.35, step: 0.1, value: 0.3 },
  { min: 0, max: 3e-7, step: 2e-7, value: 2e-7 },
  { min: -1, max: 0, step: 0.75, value: -0.25 },
  { max: 10, step: 3, value: 8 },
])('stops at the last available step for %o', (bounds) => {
  const field = <NumberInput input {...bounds} btnProps={{ type: 'submit' }} />;
  const html = renderToStaticMarkup(field);
  const buttons = html.match(/<button\b[^>]*>/g) ?? [];
  expect(buttons).toHaveLength(2);
  expect(buttons[0]).not.toMatch(/\bdisabled\b/);
  expect(buttons[1]).toMatch(/\bdisabled\b/);
  for (const button of buttons) expect(button).toContain('type="button"');
});
