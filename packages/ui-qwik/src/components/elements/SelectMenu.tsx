import {
  $,
  component$,
  Fragment,
  PropsOf,
  QRL,
  Slot,
  sync$,
  useComputed$,
  useId,
  useSignal,
  useTask$,
} from '@qwik.dev/core';
import {
  focusInvalidSelect,
  optionKeys,
} from '../../../../ui/src/dropdown.mjs';
import { getClassObject } from '../functions';
import { afterFormReset } from '../functions/afterFormReset';
import { Dropdown, DropdownProps } from './Dropdown';

interface SelectMenuProps extends Omit<DropdownProps, 'onChange$'> {
  customDropdownButton?: boolean;
  onChange$?: QRL<(event: Event, element: HTMLSelectElement) => void>;
  selectProps?: Omit<PropsOf<'select'>, 'onChange$'>;
  btnProps?: PropsOf<'button'>;
  values: {
    name: string;
    value: string | number;
    custom?: boolean;
  }[];
}

const openListbox = sync$((event: KeyboardEvent, button: HTMLButtonElement) => {
  if (
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.isComposing ||
    (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') ||
    button.getAttribute('aria-haspopup') !== 'listbox'
  )
    return;
  event.preventDefault();
  button.click();
});

const focusOption = sync$((event: KeyboardEvent, button: HTMLButtonElement) => {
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
});

export const SelectMenu = component$<SelectMenuProps>(
  ({
    customDropdownButton,
    onChange$,
    selectProps,
    btnProps,
    values,
    panelProps,
    ...props
  }) => {
    const selectValue = useSignal(props.value ?? selectProps?.value);
    const selectRef = useSignal<HTMLSelectElement>();
    const errorId = useId();
    const error = useSignal('');
    useTask$(({ track }) => {
      selectValue.value = track(() => props.value ?? selectProps?.value);
    });
    // Reselecting the placeholder changes the requested value from
    // undefined to '', but the field is still invalid.
    const selection = useComputed$(() => {
      const requested = selectValue.value?.toString();
      return Math.max(
        0,
        values.findIndex((v) => String(v.value) === requested)
      );
    });
    useTask$(({ track }) => {
      track(() => values[selection.value]?.value);
      track(() => props.disabled || selectProps?.disabled);
      track(() => selectProps?.required);
      error.value = '';
    });
    const selectedIndex = selection.value;
    const selected = values[selectedIndex];
    const keys = optionKeys(values);
    const selectedValue = selected?.value.toString();
    const disabled = props.disabled || selectProps?.disabled;
    const panel = { role: 'listbox', ...panelProps } as const;

    return (
      <Dropdown
        panelProps={panel}
        {...props}
        type="button"
        disabled={disabled}
        aria-invalid={error.value ? true : props['aria-invalid']}
        aria-errormessage={error.value ? errorId : props['aria-errormessage']}
        onKeyDown$={[
          props.onKeyDown$,
          !panelProps?.inert ? openListbox : undefined,
        ]}
      >
        <select
          q:slot="outer"
          name={props.name}
          form={props.form}
          {...selectProps}
          disabled={disabled}
          value={selectedValue}
          document:onReset$={[
            selectProps?.['document:onReset$'],
            $((event, select) => {
              afterFormReset(event, select, () => {
                error.value = '';
                const initial =
                  props.value ?? selectProps?.value ?? values[0]?.value;
                select.value = String(initial ?? '');
                if (select.selectedIndex < 0) select.selectedIndex = 0;
                selectValue.value = select.value;
              });
            }),
          ]}
          onChange$={async (event, element) => {
            selectValue.value = element.value;
            await onChange$?.(event, element);
          }}
          onFocus$={[
            selectProps?.onFocus$,
            $((_, element) => {
              const message = focusInvalidSelect(element);
              if (message) error.value = message;
            }),
          ]}
          ref={selectRef}
          tabIndex={-1}
          aria-hidden="true"
          class="sr-only valid:hidden disabled:hidden"
        >
          {values.map((value, i) => {
            return (
              <option
                key={i}
                value={value.value}
                selected={i === selectedIndex}
              >{`${value.value}`}</option>
            );
          })}
        </select>
        {error.value && (
          <span
            q:slot="outer"
            role="alert"
            id={errorId}
            class="text-lum-text block text-sm"
          >
            {error.value}
          </span>
        )}

        <Fragment q:slot="dropdown">
          <Slot name="dropdown-before" />
          {(customDropdownButton || !selected?.name || selected?.custom) && (
            <Slot name="dropdown" />
          )}
          {!customDropdownButton && !selected?.custom && selected?.name}
          <Slot name="dropdown-after" />
        </Fragment>

        {values.map(({ name, value, custom }, i) => {
          return (
            <button
              tabIndex={panel.role === 'listbox' ? -1 : undefined}
              {...btnProps}
              key={keys[i]}
              disabled={disabled || btnProps?.disabled}
              type="button"
              onKeyDown$={[btnProps?.onKeyDown$, focusOption]}
              role="option"
              aria-selected={i === selectedIndex}
              data-dismiss-dropdown="true"
              class={{
                ...getClassObject(btnProps?.class),
                'lum-btn rounded-lum-1 lum-bg-transparent': true,
                'lum-bg-lum-accent/80 hover:lum-bg-lum-accent/100':
                  i === selectedIndex,
              }}
              onClick$={[
                btnProps?.onClick$,
                $((event, button) => {
                  if (event.defaultPrevented) return;
                  if (props.hover && event.detail > 0 && !props.nocloseonclick)
                    button.blur();
                  const select = selectRef.value;
                  if (select) {
                    select.value = value.toString();
                    select.dispatchEvent(
                      new Event('change', { bubbles: true })
                    );
                  }
                  selectValue.value = value.toString();
                }),
              ]}
            >
              <Slot key={i} name={`before-${value}`} />
              {!custom && <>{name}</>}
              {custom && <Slot key={i} name={value.toString()} />}
              <Slot key={i} name={`after-${value}`} />
            </button>
          );
        })}
        <Slot name="extra-content" />
      </Dropdown>
    );
  }
);
