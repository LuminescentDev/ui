import type { PropsOf, QRL } from '@qwik.dev/core';
import { $, component$, useComputed$, useSignal } from '@qwik.dev/core';
import { getClassObject } from '../functions';
import { afterFormReset } from '../functions/afterFormReset';
import { rangeStep, rangeValue } from '../../../../ui/src/range.mjs';

interface RangeInputProps extends Omit<
  PropsOf<'input'> & { type: 'number' },
  'type'
> {
  onInput$?: QRL<(event: InputEvent, element: HTMLInputElement) => void>;
  form?: string;
  value?: number;
  min?: number;
  max?: number;
  outerProps?: PropsOf<'div'>;
}

export const RangeInput = component$<RangeInputProps>(
  ({
    value,
    min: minimum = 0,
    max: maximum = 10,
    step: requestedStep = 1,
    onInput$,
    outerProps,
    ...props
  }) => {
    const min = Number.isFinite(minimum) ? minimum : 0;
    const max = Number.isFinite(maximum) ? maximum : 10;
    const internalValue = useSignal(min);
    const step = rangeStep(requestedStep);
    const valueSignal = useComputed$(() =>
      rangeValue(value ?? internalValue.value, min, max, step)
    );
    const span = max - min;
    const filledPercentage = useComputed$(() =>
      span > 0 ? ((valueSignal.value - min) / span) * 100 : 0
    );
    const intervals = span / Number(step);

    return (
      <div
        {...outerProps}
        class={{
          'group group/range text-lum-text lum-input relative flex touch-manipulation gap-1 p-0': true,
          'has-focus-visible:outline-lum-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-solid': true,
          ...getClassObject(outerProps?.class),
        }}
      >
        {/* One repeating stripe per step. Omit dense or continuous scales. */}
        {intervals > 1 && intervals <= 100 && (
          <div
            class="absolute my-0.5 h-1 w-full opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--color-lum-border) 1px, transparent 1px)',
              backgroundSize: `${100 / intervals}% 100%`,
              clipPath: 'inset(0 0 0 1px)',
            }}
          />
        )}
        <div
          class="lum-bg-lum-accent group-hover:lum-bg-lum-accent rounded-lum h-2"
          style={{ width: `${filledPercentage.value}%` }}
        />
        <div
          class="absolute -top-1 flex flex-col items-center gap-4"
          style={{ left: `calc(${filledPercentage.value}% - 0.5rem)` }}
        >
          <div class="lum-bg-lum-accent group-hover:lum-bg-lum-accent h-4 w-4 rounded-full" />
          <div class="lum-bg-lum-card-bg lum-btn-p-2 rounded-lum absolute top-6 z-50 text-center opacity-0 transition-all group-hover/range:opacity-100 group-has-focus-visible/range:opacity-100">
            {valueSignal.value}
          </div>
        </div>
        <input
          {...props}
          min={min}
          max={max}
          type="range"
          step={step}
          value={valueSignal.value}
          class="absolute top-0 h-2 w-full cursor-pointer opacity-0"
          document:onReset$={[
            props['document:onReset$'],
            $((event, input) => {
              afterFormReset(event, input, () => {
                internalValue.value = min;
                input.value = String(
                  value === undefined ? min : valueSignal.value
                );
              });
            }),
          ]}
          onInput$={async (event, element) => {
            if (value === undefined)
              internalValue.value = element.valueAsNumber;
            if (onInput$) await onInput$(event, element);
          }}
        />
      </div>
    );
  }
);
