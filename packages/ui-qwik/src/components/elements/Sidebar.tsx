import { component$, PropsOf, Slot } from '@qwik.dev/core';
import { getClassObject } from '../functions';

interface SidebarProps extends PropsOf<'aside'> {
  floating?: boolean;
  position?: 'left' | 'right';
}

export const Sidebar = component$<SidebarProps>(
  ({ position = 'left', floating = false, ...props }) => {
    return (
      <aside
        {...props}
        class={{
          'lum-card sticky z-40 hidden overflow-y-auto px-6 pt-20 pb-0 lg:flex': true,
          'top-0 h-dvh rounded-none border-0': !floating,
          'left-0 border-r': !floating && position === 'left',
          'right-0 border-l': !floating && position === 'right',
          'rounded-lum top-2 m-2 h-[calc(100dvh-1rem)] border': floating,
          'left-2': floating && position === 'left',
          'right-2': floating && position === 'right',
          ...getClassObject(props.class),
        }}
      >
        <nav class="relative min-h-full">
          <div class="border-lum-border/10 flex items-center gap-3 border-b px-2 pb-3">
            <div class="flex-1">
              <Slot name="title" />
            </div>
          </div>

          <div
            class={{
              'mx-4 my-4 flex flex-col gap-3 lg:mx-0': true,
            }}
          >
            <Slot />
          </div>
        </nav>
      </aside>
    );
  }
);
