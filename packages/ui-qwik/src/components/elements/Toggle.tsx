import type { PropsOf } from '@qwik.dev/core';
import { component$, Slot, useId } from '@qwik.dev/core';
import { getClassObject } from '../functions';

interface ToggleProps extends Omit<
  PropsOf<'input'> & { type: 'checkbox' },
  'bind:checked' | 'type' | 'children'
> {
  form?: string;
  checkbox?: boolean;
  round?: boolean;
  outerProps?: PropsOf<'div'>;
}

export const Toggle = component$<ToggleProps>(
  ({ class: Class, checkbox, round, outerProps, ...props }) => {
    const generatedId = useId();
    const id = props.id || generatedId;

    return (
      <div
        {...outerProps}
        class={{
          'flex touch-manipulation items-center gap-3': true,
          ...getClassObject(outerProps?.class),
        }}
      >
        <label class="relative inline-flex cursor-pointer items-center">
          <input type="checkbox" {...props} id={id} class="peer sr-only" />
          <div
            class={{
              'peer-focus-visible:outline-lum-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2': true,
              'peer h-7 duration-300 ease-out hover:duration-75': true,
              "after:absolute after:top-1 after:left-1 after:h-5 after:w-5 after:border after:duration-300 after:ease-out after:content-[''] after:hover:duration-75 after:motion-safe:transition-transform": true,
              'rounded-lum after:rounded-lum-1': !round,
              'rounded-full after:rounded-full': round,
              'w-12 peer-checked:after:translate-x-full': !checkbox,
              'w-7 after:opacity-0 peer-checked:after:opacity-100': checkbox,
              'lum-toggle-bg-lum-input-bg peer-checked:lum-toggle-bg-lum-accent': true,
              ...getClassObject(Class),
            }}
          />
        </label>
        <label
          for={id}
          class="text-lum-text flex gap-2 select-none empty:hidden"
        >
          <Slot />
        </label>
      </div>
    );
  }
);
