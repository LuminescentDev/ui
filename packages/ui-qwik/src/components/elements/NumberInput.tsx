import type { PropsOf } from '@qwik.dev/core';
import { $, component$, useSignal, useStyles$ } from '@qwik.dev/core';
import { Plus } from '../../svg/Plus';
import { Minus } from '../../svg/Minus';
import { getClassObject } from '../functions';
import { afterFormReset } from '../functions/afterFormReset';

interface BaseNumberInputProps extends Omit<
  PropsOf<'input'> & { type: 'number' },
  'type'
> {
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

function stepInput(input: HTMLInputElement | null, direction: number) {
  if (
    !input ||
    input.disabled ||
    input.readOnly ||
    input.step === 'any' ||
    !direction
  )
    return;
  const previous = input.value;
  if (direction > 0) input.stepUp();
  else input.stepDown();
  if (input.value !== previous) {
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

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

    const internalValue = useSignal(0);
    const currentValue = value ?? internalValue.value;
    const disabled = props.disabled || props.readOnly || btnProps?.disabled;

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
          type="button"
          {...btnProps}
          class={{
            'lum-btn rounded-r-sm p-2': true,
            ...getClassObject(btnProps?.class),
          }}
          data-action="decrement"
          aria-label="Decrement"
          disabled={
            disabled || (props.min !== undefined && currentValue <= props.min)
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
            preventdefault:wheel={!props.disabled && !props.readOnly}
            onWheel$={[
              props.onWheel$,
              $((e, element) => stepInput(element, -e.deltaY)),
            ]}
          />
        )}
        <button
          type="button"
          {...btnProps}
          class={{
            'lum-btn rounded-l-sm p-2': true,
            ...getClassObject(btnProps?.class),
          }}
          data-action="increment"
          aria-label="Increment"
          disabled={
            disabled || (props.max !== undefined && currentValue >= props.max)
          }
          onClick$={[btnProps?.onClick$, onIncrement$ ?? handleStep]}
        >
          <Plus size={20} />
        </button>
      </div>
    );
  }
);
