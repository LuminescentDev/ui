import type { ClassList, PropsOf } from '@qwik.dev/core';
import {
  $,
  Slot,
  component$,
  useId,
  useSignal,
  useTask$,
} from '@qwik.dev/core';
import { Menu } from '~/svg/Menu';
import { getClassObject } from '../functions';
import { ButtonContainer } from './ButtonContainer';

interface NavProps extends PropsOf<'nav'> {
  fixed?: boolean;
  floating?: boolean;
  noblur?: boolean;
  nohamburger?: boolean;
  nodismiss?: boolean;
  innerProps?: PropsOf<'div'>;
  panelProps?: PropsOf<'div'>;
  mobileNavProps?: PropsOf<'div'>;
  colorClass?: ClassList;
}

export const Nav = component$<NavProps>(
  ({
    fixed,
    floating,
    noblur,
    nohamburger,
    nodismiss,
    class: Class,
    colorClass = 'lum-bg-lum-card-bg',
    innerProps,
    panelProps,
    mobileNavProps,
    ...props
  }) => {
    const menu = useSignal(false);
    const trigger = useSignal<HTMLButtonElement>();
    const generatedId = useId();
    const panelId = panelProps?.id ?? generatedId;

    useTask$(({ track, cleanup }) => {
      if (!track(() => menu.value)) return;
      if (track(() => nohamburger)) {
        menu.value = false;
        return;
      }
      const doc = trigger.value?.ownerDocument;
      if (track(() => nodismiss) || !doc) return;
      const onClick = (event: MouseEvent) => {
        if (
          event.target instanceof Element &&
          event.target.closest('.nav-ignore-dismiss')
        )
          return;
        menu.value = false;
      };
      doc.addEventListener('click', onClick);
      cleanup(() => doc.removeEventListener('click', onClick));
    });

    return (
      <nav
        {...props}
        onKeyDown$={[
          props.onKeyDown$,
          $((event) => {
            if (
              menu.value &&
              event.key === 'Escape' &&
              !event.defaultPrevented
            ) {
              menu.value = false;
              trigger.value?.focus();
            }
          }),
        ]}
        class={{
          'top-0 left-0 z-50 flex flex-col': true,
          'w-full': !floating,
          'mx-2 w-[calc(100%-(--spacing(4)))]': floating,
          fixed: fixed,
          absolute: !fixed,
          ...getClassObject(Class),
        }}
      >
        {!nohamburger && (
          <div
            {...panelProps}
            id={panelId}
            inert={panelProps?.inert || !menu.value}
            class={{
              'lum-card absolute top-full max-w-7xl gap-2 px-2 py-4 motion-safe:transition-all sm:hidden': true,
              'mx-4 w-[calc(100%-(--spacing(8)))]': floating,
              'mx-2 w-[calc(100%-(--spacing(4)))]': !floating,
              'mt-2': menu.value,
              'pointer-events-none -mt-2 scale-95 opacity-0': !menu.value,
              'backdrop-blur-lg': !noblur,
              ...getClassObject(colorClass),
              ...getClassObject(panelProps?.class),
            }}
          >
            <Slot name="hamburger" />
          </div>
        )}
        <ButtonContainer
          {...mobileNavProps}
          class={{
            'fixed right-0 bottom-0 left-0 z-50 mx-2 mb-1 flex backdrop-blur-lg sm:hidden': true,
            ...getClassObject(colorClass),
            ...getClassObject(mobileNavProps?.class),
          }}
        >
          <Slot name="mobile" />
        </ButtonContainer>
        <div
          {...innerProps}
          style={!floating ? { '--lum-depth': 0 } : undefined}
          class={{
            'flex w-full justify-evenly px-2': true,
            'backdrop-blur-lg': !noblur,
            'border-x-0! border-t-0!': !floating,
            'rounded-lum mx-auto mt-2 max-w-7xl border': floating,
            ...getClassObject(colorClass),
            ...getClassObject(innerProps?.class),
          }}
        >
          <div
            {...innerProps}
            class={{
              'flex flex-1 items-center justify-start gap-2 py-2 empty:hidden': true,
              ...getClassObject(innerProps?.class),
            }}
          >
            <Slot name="start" />
          </div>
          <div
            {...innerProps}
            class={{
              'flex flex-1 items-center justify-center gap-2 py-2 empty:hidden': true,
              ...getClassObject(innerProps?.class),
            }}
          >
            <Slot name="center" />
          </div>
          <div
            {...innerProps}
            class={{
              'flex flex-1 items-center justify-end gap-2 py-2 empty:hidden': true,
              ...getClassObject(innerProps?.class),
            }}
          >
            <Slot name="end" />
            {!nohamburger && (
              <button
                ref={trigger}
                type="button"
                name="Navigation Menu"
                title="Navigation Menu"
                aria-expanded={menu.value}
                aria-controls={panelId}
                class="lum-btn lum-bg-transparent rounded-lum-2 nav-ignore-dismiss p-2 sm:hidden"
                onClick$={() => {
                  menu.value = !menu.value;
                }}
              >
                <Menu size={24} />
              </button>
            )}
          </div>
        </div>
      </nav>
    );
  }
);
