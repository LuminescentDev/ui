import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { onFormReset } from '../functions/onFormReset';
import { rangeStep, rangeValue } from '../../../../ui/src/range.mjs';
import { getClasses } from '../functions';

export interface RangeInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type'
> {
  value?: number;
  min?: number;
  max?: number;
  outerProps?: React.HTMLAttributes<HTMLDivElement>;
}

export function RangeInput({
  value,
  min: minimum = 0,
  max: maximum = 10,
  step: requestedStep = 1,
  defaultValue,
  onInput,
  outerProps,
  ...props
}: RangeInputProps) {
  const min = Number.isFinite(minimum) ? minimum : 0;
  const max = Number.isFinite(maximum) ? maximum : 10;
  const inputRef = useRef<HTMLInputElement>(null);
  const initialValue = Number(defaultValue ?? min);
  const [internalValue, setInternalValue] = useState(initialValue);
  useEffect(() => {
    const field = inputRef.current;
    if (!field || value !== undefined) return;
    return onFormReset(field.form, () => setInternalValue(initialValue));
  }, [initialValue, props.form, value]);

  const step = rangeStep(requestedStep);
  const currentValue = rangeValue(value ?? internalValue, min, max, step);
  const span = max - min;
  const filledPercentage = span > 0 ? ((currentValue - min) / span) * 100 : 0;
  const intervals = span / Number(step);

  return (
    <div
      {...outerProps}
      className={getClasses({
        'group group/range text-lum-text lum-input relative flex touch-manipulation gap-1 p-0': true,
        'has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-4 has-focus-visible:outline-lum-accent': true,
        [outerProps?.className ?? '']: !!outerProps?.className,
      })}
    >
      {/* One repeating stripe per step. Omit dense or continuous scales. */}
      {intervals > 1 && intervals <= 100 && (
        <div
          className="absolute my-0.5 h-1 w-full opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, var(--color-lum-border) 1px, transparent 1px)',
            backgroundSize: `${100 / intervals}% 100%`,
            clipPath: 'inset(0 0 0 1px)',
          }}
        />
      )}
      <div
        className="lum-bg-lum-accent group-hover:lum-bg-lum-accent rounded-lum h-2"
        style={{ width: `${filledPercentage}%` }}
      />
      <div
        className="absolute -top-1 flex flex-col items-center gap-4"
        style={{ left: `calc(${filledPercentage}% - 0.5rem)` }}
      >
        <div className="lum-bg-lum-accent group-hover:lum-bg-lum-accent h-4 w-4 rounded-full" />
        <div className="lum-bg-lum-card-bg lum-btn-p-2 rounded-lum absolute top-6 z-50 text-center opacity-0 transition-all group-hover/range:opacity-100 group-has-focus-visible/range:opacity-100">
          {currentValue}
        </div>
      </div>
      <input
        {...props}
        min={min}
        max={max}
        ref={inputRef}
        type="range"
        step={step}
        value={currentValue}
        className="absolute top-0 h-2 w-full cursor-pointer opacity-0"
        onInput={(e) => {
          if (value === undefined)
            setInternalValue(e.currentTarget.valueAsNumber);
          if (onInput) onInput(e);
        }}
      />
    </div>
  );
}
