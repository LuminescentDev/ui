import type { PropsOf } from '@qwik.dev/core';
import {
  $,
  component$,
  Slot,
  useId,
  useSignal,
  useTask$,
} from '@qwik.dev/core';
import {
  dismissOnEscape,
  focusListbox,
  hoverTrigger,
  watchDropdown,
} from '../../../../ui/src/dropdown.mjs';
import { DropdownButton, DropdownButtonProps } from './DropdownButton';
import { getClassObject } from '../functions';

export interface DropdownProps extends DropdownButtonProps {
  panelProps?: PropsOf<'div'>;
  noblur?: boolean;
  nocloseonclick?: boolean;
  hover?: boolean;
  align?: 'left' | 'right' | 'center';
  top?: boolean;
  outerProps?: PropsOf<'div'>;
}

export const Dropdown = component$<DropdownProps>(
  ({
    class: Class,
    panelProps,
    noblur,
    nocloseonclick,
    hover,
    align,
    top,
    outerProps,
    ...props
  }) => {
    const opened = useSignal(false);
    const trigger = useSignal<HTMLButtonElement>();
    const generatedId = useId();
    const panelId = panelProps?.id ?? generatedId;
    const listbox = panelProps?.role === 'listbox';

    useTask$(({ track, cleanup }) => {
      if (!track(() => opened.value)) return;
      if (track(() => props.disabled)) {
        opened.value = false;
        return;
      }
      const button = trigger.value;
      if (!button) return;
      const close = track(() => nocloseonclick)
        ? undefined
        : () => (opened.value = false);
      cleanup(watchDropdown(button, close));
    });

    return (
      <div
        {...outerProps}
        data-lum-dropdown=""
        onKeyDown$={[
          outerProps?.onKeyDown$,
          $((e) => {
            if (opened.value)
              dismissOnEscape(e, trigger.value, () => (opened.value = false));
          }),
        ]}
        class={{
          'relative touch-manipulation': true,
          group: hover && !props.disabled,
          ...getClassObject(outerProps?.class),
        }}
      >
        <Slot name="outer" />
        <DropdownButton
          aria-haspopup={listbox ? 'listbox' : 'true'}
          {...props}
          id={props.id ? `${props.id}-dropdown` : undefined}
          opened={opened.value}
          hover={hover}
          aria-controls={panelId}
          class={{
            'w-full': true,
            ...getClassObject(Class),
          }}
          onClick$={[
            props.onClick$,
            $((event, button) => {
              if (props.disabled || event.defaultPrevented) return;
              const keyboard =
                !panelProps?.inert &&
                event.detail === 0 &&
                button.matches(':focus');
              if (hover && !keyboard) return;
              trigger.value = button;
              if (listbox && keyboard) {
                opened.value = true;
                focusListbox(button);
              } else opened.value = !opened.value;
            }),
          ]}
        >
          <Slot name="dropdown" />
        </DropdownButton>
        {hover && (
          <div
            class={{
              'absolute h-2 w-full': true,
              'bottom-full': top,
            }}
          />
        )}
        <div
          {...panelProps}
          id={panelId}
          onFocusIn$={[
            panelProps?.onFocusIn$,
            hover
              ? $((_, panel) => {
                  if (opened.value) return;
                  const button = hoverTrigger(panel);
                  if (!button) return;
                  trigger.value = button;
                  opened.value = true;
                })
              : undefined,
          ]}
          inert={
            panelProps?.inert || props.disabled || (!hover && !opened.value)
          }
          class={{
            ...getClassObject(panelProps?.class),
            'lum-bg-lum-input-bg absolute z-1000': true,
            'lum-scroll rounded-lum flex max-h-72 transform-gpu flex-col gap-1 overflow-auto border p-1 ease-out select-none motion-safe:transition-all': true,
            'focus-within:pointer-events-auto focus-within:scale-100 focus-within:opacity-100 focus-within:duration-75':
              hover,
            'backdrop-blur-lg': !noblur,
            'left-0': align === 'left',
            'right-0': align === 'right',
            'left-1/2 -translate-x-1/2': align === 'center',
            'bottom-full mb-2': top,
            'mt-2': !top,
            'pointer-events-none scale-95 opacity-0': !opened.value,
            'duration-300 group-hover:pointer-events-auto group-hover:scale-100 group-hover:opacity-100 group-hover:duration-75':
              hover,
          }}
        >
          <Slot />
        </div>
      </div>
    );
  }
);
