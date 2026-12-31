import type React from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import {
  focusInvalidSelect,
  optionKeys,
} from '../../../../ui/src/dropdown.mjs';
import { onFormReset } from '../functions/onFormReset';
import { Dropdown } from './Dropdown';
import type { DropdownProps } from './Dropdown';
import { getClasses } from '../functions';

export interface SelectMenuProps extends Omit<DropdownProps, 'onChange'> {
  customDropdownButton?: boolean;
  customDropdown?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  selectProps?: Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'>;
  btnProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  values?: {
    name: React.ReactNode;
    value: string | number;
    custom?: boolean;
  }[];
  dropdownBefore?: React.ReactNode;
  dropdownAfter?: React.ReactNode;
  extraContent?: React.ReactNode;
  renderBefore?: (value: string | number) => React.ReactNode;
  renderAfter?: (value: string | number) => React.ReactNode;
  renderOption?: (value: string | number) => React.ReactNode;
}

function openListbox(event: React.KeyboardEvent<HTMLButtonElement>) {
  const button = event.currentTarget;
  if (
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.nativeEvent.isComposing ||
    (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') ||
    button.getAttribute('aria-haspopup') !== 'listbox'
  )
    return;
  event.preventDefault();
  button.click();
}

function focusOption(event: React.KeyboardEvent<HTMLButtonElement>) {
  const button = event.currentTarget;
  if (
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return;
  const { key } = event;
  if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return;

  const panel = button.parentElement;
  if (!panel) return;
  event.preventDefault();
  const direction =
    key === 'ArrowUp' || key === 'End'
      ? 'previousElementSibling'
      : 'nextElementSibling';
  let option =
    key === 'Home'
      ? panel.firstElementChild
      : key === 'End'
        ? panel.lastElementChild
        : button[direction];
  while (option) {
    if (
      option.matches(
        'button[role="option"]:not([disabled]):not([hidden]):not([inert]):not([aria-hidden="true"]):not([aria-disabled="true"])'
      )
    ) {
      (option as HTMLButtonElement).focus();
      if (option.matches(':focus')) return;
    }
    option = option[direction];
  }
}

export function SelectMenu({
  customDropdownButton,
  customDropdown,
  onChange,
  selectProps,
  defaultValue,
  btnProps,
  values,
  dropdownBefore,
  dropdownAfter,
  extraContent,
  children,
  panelProps,
  renderBefore,
  renderAfter,
  renderOption,
  ...props
}: SelectMenuProps) {
  const isCustomButton = customDropdownButton || customDropdown;
  const initialValue = String(
    defaultValue ?? selectProps?.defaultValue ?? values?.[0]?.value ?? ''
  );
  const [internalValue, setSelectValue] = useState(initialValue);
  const controlledValue = props.value ?? selectProps?.value;
  const requested = String(controlledValue ?? internalValue);
  const selectedIndex = Math.max(
    0,
    values?.findIndex((v) => String(v.value) === requested) ?? -1
  );
  const selected = values?.[selectedIndex];
  const keys = optionKeys(values ?? []);
  const selectValue = String(selected?.value ?? '');
  const selectRef = useRef<HTMLSelectElement>(null);
  const disabled = props.disabled || selectProps?.disabled;
  const panel = { role: 'listbox', ...panelProps } as const;

  const errorId = useId();
  const [error, setError] = useState('');
  useEffect(() => setError(''), [selectValue, disabled, selectProps?.required]);

  const resetValue = controlledValue === undefined ? initialValue : selectValue;
  const hasValues = !!values;
  useEffect(() => {
    const select = selectRef.current;
    if (!select) return;
    return onFormReset(select.form, () => {
      setError('');
      select.value = resetValue;
      if (select.selectedIndex < 0) select.selectedIndex = 0;
      setSelectValue(select.value);
    });
  }, [hasValues, props.form, selectProps?.form, resetValue]);

  const dropdownLabel = (
    <>
      {dropdownBefore}
      {(isCustomButton ||
        (!selected?.name && selected?.name !== 0) ||
        selected?.custom) &&
        children}
      {!isCustomButton && !selected?.custom && selected?.name}
      {dropdownAfter}
    </>
  );

  return (
    <Dropdown
      {...props}
      type="button"
      disabled={disabled}
      aria-invalid={error ? true : props['aria-invalid']}
      aria-errormessage={error ? errorId : props['aria-errormessage']}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (!panelProps?.inert) openListbox(event);
      }}
      panelProps={panel}
      dropdown={dropdownLabel}
      outerContent={
        values && (
          <>
            <select
              name={props.name}
              form={props.form}
              {...selectProps}
              disabled={disabled}
              defaultValue={undefined}
              onChange={(e) => {
                setSelectValue(e.target.value);
                if (onChange) onChange(e);
              }}
              onFocus={(event) => {
                selectProps?.onFocus?.(event);
                const message = focusInvalidSelect(event.currentTarget);
                if (message) setError(message);
              }}
              ref={selectRef}
              value={selectValue}
              tabIndex={-1}
              aria-hidden="true"
              className="sr-only valid:hidden disabled:hidden"
            >
              {values.map((val, i) => (
                <option key={i} value={val.value}>
                  {`${val.value}`}
                </option>
              ))}
            </select>
            {error && (
              <span
                role="alert"
                id={errorId}
                className="text-lum-text block text-sm"
              >
                {error}
              </span>
            )}
          </>
        )
      }
    >
      {values?.map(({ name, value, custom }, i) => (
        <button
          key={keys[i]}
          tabIndex={panel.role === 'listbox' ? -1 : undefined}
          {...btnProps}
          disabled={disabled || btnProps?.disabled}
          type="button"
          onKeyDown={(event) => {
            btnProps?.onKeyDown?.(event);
            focusOption(event);
          }}
          role="option"
          aria-selected={i === selectedIndex}
          data-dismiss-dropdown="true"
          className={getClasses({
            'lum-btn rounded-lum-1 lum-bg-transparent': true,
            'lum-bg-lum-accent/80 hover:lum-bg-lum-accent/100':
              i === selectedIndex,
            [btnProps?.className ?? '']: !!btnProps?.className,
          })}
          onClick={(e) => {
            btnProps?.onClick?.(e);
            if (e.defaultPrevented) return;
            if (props.hover && e.detail > 0 && !props.nocloseonclick)
              e.currentTarget.blur();
            const select = selectRef.current;
            if (select) {
              select.value = value.toString();
              select.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }}
        >
          {renderBefore?.(value)}
          {custom ? (renderOption?.(value) ?? name) : name}
          {renderAfter?.(value)}
        </button>
      ))}
      {extraContent}
    </Dropdown>
  );
}

export const SelectMenuRaw = SelectMenu;
