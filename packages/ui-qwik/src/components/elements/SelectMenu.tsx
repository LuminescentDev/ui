import {
  component$,
  Fragment,
  PropsOf,
  QRL,
  Slot,
  sync$,
  useSignal,
} from '@qwik.dev/core';
import { getClassObject } from '../functions';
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
      return;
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
    const selectValue = useSignal(props.value);
    const selectRef = useSignal<HTMLSelectElement>();
    const selected =
      values?.find((v) => v.value === selectValue.value) ?? values?.[0];

    return (
      <Dropdown panelProps={{ role: 'listbox', ...panelProps }} {...props}>
        <select
          q:slot="outer"
          onChange$={onChange$}
          {...selectProps}
          ref={selectRef}
          class="hidden"
        >
          {values.map((value, i) => {
            return (
              <option key={i} value={value.value}>{`${value.value}`}</option>
            );
          })}
        </select>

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
              {...btnProps}
              key={i}
              type="button"
              onKeyDown$={[btnProps?.onKeyDown$, focusOption]}
              role="option"
              aria-selected={selectValue.value === value.toString()}
              data-dismissDropdown="true"
              class={{
                ...getClassObject(btnProps?.class),
                'lum-btn rounded-lum-1 lum-bg-transparent': true,
                'lum-bg-lum-accent/80 hover:lum-bg-lum-accent/100':
                  selectValue.value === value.toString(),
              }}
              onClick$={(e, el) => {
                // blur the button to remove focus and close the dropdown
                el.blur();

                // set the value of the select element
                const select = selectRef.value;
                if (select) {
                  select.value = value.toString();
                  select.dispatchEvent(new Event('change'));
                }
                selectValue.value = value.toString();
              }}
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
