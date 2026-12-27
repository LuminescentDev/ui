import { expect, it } from 'vite-plus/test';
import { getClassObject } from '../src/components/functions';

it('combines nested lists, conditional flags and class groups', () => {
  expect(
    getClassObject([
      'flex gap-2',
      [false, null, undefined, { hidden: false, active: true }],
      ['p-2', ['rounded']],
    ])
  ).toEqual({
    'flex gap-2': true,
    hidden: false,
    active: true,
    'p-2': true,
    rounded: true,
  });
});

it('normalizes flags without mutating the caller or hiding an earlier class', () => {
  const flags = Object.freeze({ active: 0, hidden: '', visible: 'yes' });
  expect(getClassObject(flags)).toEqual({
    active: false,
    hidden: false,
    visible: true,
  });
  expect(getClassObject(['active', flags]).active).toBe(true);
  expect(getClassObject([flags, 'active']).active).toBe(true);
});

it('returns a usable record for missing and conditional classes', () => {
  for (const value of [null, undefined, false, ''] as const) {
    expect(getClassObject(value)).toEqual({});
  }
});

it('keeps names that match object properties', () => {
  const classes = getClassObject(['__proto__', { constructor: false }]);
  expect(Object.keys(classes)).toEqual(['__proto__', 'constructor']);
  expect(classes.constructor).toBe(false);
});
