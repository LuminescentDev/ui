import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { onFormReset } from '../functions/onFormReset';
import { stepInput, stepMaximum } from '../../../../ui/src/range.mjs';
import { MinusIcon, PlusIcon } from 'lucide-react';
import { getClasses } from '../functions';

export interface NumberInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type'
> {
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  input?: boolean;
  outerProps?: React.HTMLAttributes<HTMLDivElement>;
  btnProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  onDecrement?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onIncrement?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export function NumberInput({
  input,
  className,
  onDecrement,
  onIncrement,
  value,
  defaultValue = 0,
  step = 1,
  outerProps,
  btnProps,
  ...props
}: NumberInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [internalValue, setInternalValue] = useState(() =>
    defaultValue === '' ? NaN : Number(defaultValue)
  );
  useEffect(() => {
    const field = inputRef.current;
    if (!field || value !== undefined) return;
    return onFormReset(field.form, () => setInternalValue(field.valueAsNumber));
  }, [input, props.form, value]);

  const currentValue = value ?? internalValue;
  const disabled = props.disabled || props.readOnly || btnProps?.disabled;
  const max =
    input && !onIncrement
      ? stepMaximum(props.max, props.min ?? value ?? Number(defaultValue), step)
      : props.max;

  return (
    <div
      {...outerProps}
      className={getClasses({
        'text-lum-text flex touch-manipulation gap-1': true,
        [outerProps?.className ?? '']: !!outerProps?.className,
      })}
    >
      <button
        {...btnProps}
        type="button"
        className={getClasses({
          'lum-btn rounded-r-sm p-2': true,
          [btnProps?.className ?? '']: !!btnProps?.className,
        })}
        data-action="decrement"
        aria-label="Decrement"
        disabled={
          disabled ||
          (!input && !onDecrement) ||
          (props.min !== undefined && currentValue <= props.min)
        }
        onClick={(e) => {
          btnProps?.onClick?.(e);
          if (onDecrement) return onDecrement(e);
          if (!e.defaultPrevented) stepInput(inputRef.current, -1);
        }}
      >
        <MinusIcon size={20} />
      </button>
      {input && (
        <input
          {...props}
          type="number"
          ref={inputRef}
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          step={step}
          className={getClasses({
            'lum-input lum-input-p-1 rounded-sm text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none': true,
            [className ?? '']: !!className,
          })}
          onInput={(e) => {
            if (value === undefined)
              setInternalValue(e.currentTarget.valueAsNumber);
            props.onInput?.(e);
          }}
        />
      )}
      <button
        {...btnProps}
        type="button"
        className={getClasses({
          'lum-btn rounded-l-sm p-2': true,
          [btnProps?.className ?? '']: !!btnProps?.className,
        })}
        data-action="increment"
        aria-label="Increment"
        disabled={
          disabled ||
          (!input && !onIncrement) ||
          (max !== undefined && currentValue >= max)
        }
        onClick={(e) => {
          btnProps?.onClick?.(e);
          if (onIncrement) return onIncrement(e);
          if (!e.defaultPrevented) stepInput(inputRef.current, 1);
        }}
      >
        <PlusIcon size={20} />
      </button>
    </div>
  );
}
