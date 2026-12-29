import { expect, it, vi } from 'vite-plus/test';
import {
  rangeStep,
  rangeValue,
  stepInput,
  stepMaximum,
} from '../packages/ui/src/range.mjs';

it.each([
  [0, 10, 3, 5, 6],
  [0, 10, 3, 10, 9],
  [2, 8, 4, 4, 6],
  [2, 8, 4, 8, 6],
  [5, 10, 12, 10, 5],
  [0, 1, 0.1, 0.15, 0.2],
  [-1, 1, 0.1, -0.15, -0.1],
  [0, 0.3, 0.1, 0.3, 0.3],
  [-0.95, 0.35, 0.1, 0.33699999999999997, 0.35],
  [-0.2, 0.1, 0.03, 0.08499999999999996, 0.07],
  [0, 1, 1e-7, 2.5e-7, 3e-7],
] as const)(
  'matches native steps from %s to %s by %s at %s',
  (min, max, step, value, expected) => {
    expect(rangeValue(value, min, max, step)).toBe(expected);
  }
);

it('supports continuous ranges and falls back to a unit step for invalid values', () => {
  for (const step of ['any', 'ANY']) {
    expect(rangeValue(1.75, 0, 2, rangeStep(step))).toBe(1.75);
    expect(rangeValue(3, 0, 2, rangeStep(step))).toBe(2);
  }
  for (const step of ['invalid', 0, -1, NaN, Infinity]) {
    expect(rangeStep(step)).toBe(1);
  }
  expect(rangeStep('0.25')).toBe(0.25);
});
it.each([
  [10, 0, 3, 9],
  [10, 2, 3, 8],
  [0.35, -0.2, 0.1, 0.3],
  [-1.01, 0, 0.1, -1.1],
  [-3, 2, 2, -4],
  [3e-7, 0, 2e-7, 2e-7],
  [0.3, 0, 0.1, 0.3],
  [2.5, 0, 0, 2],
  [11, NaN, 3, 9],
] as const)(
  'finds the last number step at or before %s from %s by %s',
  (max, base, step, expected) => {
    expect(stepMaximum(max, base, step)).toBe(expected);
  }
);

it('keeps a number field without a maximum unbounded', () => {
  expect(stepMaximum(undefined, 0, 1)).toBeUndefined();
});

it('emits one bubbling event for a step that changes the field', () => {
  const field = Object.assign(new EventTarget(), {
    value: '6',
    step: '3',
    disabled: false,
    readOnly: false,
    stepUp() {
      this.value = '9';
    },
    stepDown() {
      this.value = '6';
    },
  }) as HTMLInputElement;
  const onInput = vi.fn((event: Event) => event.bubbles);
  field.addEventListener('input', onInput);
  stepInput(field, 1);
  expect(field.value).toBe('9');
  expect(onInput).toHaveBeenCalledOnce();
  expect(onInput).toHaveReturnedWith(true);
  stepInput(field, 1);
  expect(onInput).toHaveBeenCalledOnce();
  stepInput(field, -1);
  expect(field.value).toBe('6');
  expect(onInput).toHaveBeenCalledTimes(2);
});

it.each([
  { disabled: true },
  { readOnly: true },
  { step: 'any' },
  { step: 'ANY' },
])('skips unavailable native steps for %o', (state) => {
  const step = vi.fn();
  const field = {
    disabled: false,
    readOnly: false,
    step: '1',
    stepUp: step,
    stepDown: step,
    ...state,
  } as unknown as HTMLInputElement;
  stepInput(field, 1);
  stepInput(field, -1);
  expect(step).not.toHaveBeenCalled();
});
