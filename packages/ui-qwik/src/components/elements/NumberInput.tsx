import type { PropsOf } from '@qwik.dev/core';
import {
  $,
  component$,
  useComputed$,
  useSignal,
  useStyles$,
} from '@qwik.dev/core';
import { stepInput, stepMaximum } from '../../../../ui/src/range.mjs';
import { Plus } from '../../svg/Plus';
import { Minus } from '../../svg/Minus';
import { getClassObject } from '../functions';
import { afterFormReset } from '../functions/afterFormReset';

interface BaseNumberInputProps extends Omit<
  PropsOf<'input'> & { type: 'number' },
  'type'
> {
  form?: string;
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  outerProps?: PropsOf<'div'>;
  btnProps?: PropsOf<'button'>;
}

type NumberInputProps = BaseNumberInputProps &
  (
    | {
        input: true;
        onDecrement$?: PropsOf<'button'>['onClick$'];
        onIncrement$?: PropsOf<'button'>['onClick$'];
      }
    | {
        input?: false;
        onDecrement$: PropsOf<'button'>['onClick$'];
        onIncrement$: PropsOf<'button'>['onClick$'];
      }
  );

export const NumberInput = component$<NumberInputProps>(
  ({
    input,
    class: Class,
    onDecrement$,
    onIncrement$,
    value,
    step = 1,
    outerProps,
    btnProps,
    ...props
  }) => {
    useStyles$(`
    .lum-number-input::-webkit-outer-spin-button,
    .lum-number-input::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
    .lum-number-input {
      -moz-appearance: textfield;
    }
  `);

    // Track bounds without writing back to the uncontrolled field while the
    // user is typing a sign, decimal point or incomplete exponent.
    const internalValue = useSignal(0);
    const currentValue = useComputed$(() => value ?? internalValue.value);
    const disabled = props.disabled || props.readOnly || btnProps?.disabled;
    const max =
      input && !onIncrement$
        ? stepMaximum(props.max, props.min ?? value ?? 0, step)
        : props.max;

    const handleStep = $((event: Event, button: HTMLButtonElement) => {
      if (event.defaultPrevented) return;
      stepInput(
        button.parentElement?.querySelector('input') ?? null,
        button.getAttribute('data-action') === 'increment' ? 1 : -1
      );
    });

    return (
      <div
        {...outerProps}
        class={{
          'text-lum-text flex touch-manipulation gap-1': true,
          ...getClassObject(outerProps?.class),
        }}
      >
        <button
          {...btnProps}
          type="button"
          class={{
            'lum-btn rounded-r-sm p-2': true,
            ...getClassObject(btnProps?.class),
          }}
          data-action="decrement"
          aria-label="Decrement"
          disabled={
            disabled ||
            (props.min !== undefined && currentValue.value <= props.min)
          }
          onClick$={[btnProps?.onClick$, onDecrement$ ?? handleStep]}
        >
          <Minus size={20} />
        </button>
        {input && (
          <input
            {...props}
            type="number"
            value={value ?? 0}
            step={step}
            class={{
              'lum-number-input lum-input lum-input-p-1 rounded-sm text-center': true,
              ...getClassObject(Class),
            }}
            document:onReset$={[
              props['document:onReset$'],
              $((event, input) => {
                afterFormReset(event, input, () => {
                  input.value = String(value ?? 0);
                  internalValue.value = value ?? 0;
                });
              }),
            ]}
            onInput$={[
              $((_, element) => {
                if (value === undefined)
                  internalValue.value = element.valueAsNumber;
              }),
              props.onInput$,
            ]}
          />
        )}
        <button
          {...btnProps}
          type="button"
          class={{
            'lum-btn rounded-l-sm p-2': true,
            ...getClassObject(btnProps?.class),
          }}
          data-action="increment"
          aria-label="Increment"
          disabled={
            disabled || (max !== undefined && currentValue.value >= max)
          }
          onClick$={[btnProps?.onClick$, onIncrement$ ?? handleStep]}
        >
          <Plus size={20} />
        </button>
      </div>
    );
  }
);
