import { component$, useStore } from '@qwik.dev/core';
import {
  Anchor,
  DropdownButton,
  Sidebar as SidebarEl,
  Toggle,
} from '@luminescent/ui-qwik';

interface sidebarOptions {
  right?: boolean;
  floating?: boolean;
  dropdownOpen?: boolean;
}

export const Sidebar = component$(({ id }: { id: string }) => {
  const store = useStore<sidebarOptions>({});
  return (
    <div class="lum-card">
      <Anchor id={id}>
        <h2
          id={id}
          class="text-xl font-bold whitespace-nowrap text-white sm:text-2xl"
        >
          Sidebar
        </h2>
      </Anchor>
      <Toggle
        id="sidebar-floating"
        onChange$={(e, element) => (store.floating = element.checked)}
      >
        floating
      </Toggle>
      <Toggle
        id="sidebar-right"
        onChange$={(e, element) => (store.right = element.checked)}
      >
        position="right"
      </Toggle>
      <div class="lum-card h-150 overflow-auto p-0">
        <SidebarEl
          floating={store.floating}
          position={store.right ? 'right' : 'left'}
        >
          <h3 q:slot="title" class="text-lg font-bold">
            Sidebar
          </h3>

          <div class="flex items-center gap-3">
            <input
              type="text"
              placeholder="Search..."
              class="lum-input lum-btn-p-1 w-full"
            />
          </div>

          <button class="lum-btn lum-bg-transparent hidden sm:flex">
            Button
          </button>

          <DropdownButton
            opened={store.dropdownOpen}
            id="sidebar-dropdown"
            onClick$={() => {
              store.dropdownOpen = !store.dropdownOpen;
            }}
            class={{
              'lum-bg-transparent border-b-lum-border/10 -mb-4 w-full': true,
            }}
          >
            Dropdown
          </DropdownButton>
          <div
            class={{
              'border-l-lum-border/10 flex flex-col gap-1 overflow-hidden border-l pt-2 pl-2 transition-all duration-200': true,
              'max-h-0 scale-98 opacity-0': !store.dropdownOpen,
              'mt-1 max-h-screen opacity-100': store.dropdownOpen,
            }}
          >
            <button class="lum-btn lum-bg-transparent lum-btn-p-1">
              Option 1
            </button>
            <button class="lum-btn lum-bg-transparent lum-btn-p-1">
              Option 2
            </button>
            <button class="lum-btn lum-bg-transparent lum-btn-p-1">
              Option 3
            </button>
          </div>
        </SidebarEl>
      </div>
      <textarea
        class="lum-input h-32"
        value={`
<Sidebar${store.floating ? ' floating' : ''}${store.right ? ' position="right"' : ''}>
  <h3 q:slot="title" class="text-lg font-bold">
    Sidebar
  </h3>

  <div class="flex gap-3 items-center">
    <input
      type="text"
      placeholder="Search..."
      class="w-full lum-input lum-btn-p-1"
    />
  </div>

  <button class="lum-btn lum-bg-transparent hidden sm:flex">
    Button
  </button>

  <DropdownButton opened={store.dropdownOpen}
    id="sidebar-dropdown"
    onClick$={() => {
      store.dropdownOpen = !store.dropdownOpen;
    }}
    class={{
      'w-full lum-bg-transparent border-b-lum-border/10 -mb-4': true,
    }}
  >
    Dropdown
  </DropdownButton>
  <div class={{
    'transition-all duration-200 overflow-hidden flex flex-col gap-1 pl-2 pt-2 border-l border-l-lum-border/10': true,
    'max-h-0 opacity-0 scale-98': !store.dropdownOpen,
    'max-h-screen opacity-100 mt-1': store.dropdownOpen,
  }}>
    <button class="lum-btn lum-bg-transparent lum-btn-p-1">
      Option 1
    </button>
    <button class="lum-btn lum-bg-transparent lum-btn-p-1">
      Option 2
    </button>
    <button class="lum-btn lum-bg-transparent lum-btn-p-1">
      Option 3
    </button>
  </div>
</Sidebar>`}
      />
    </div>
  );
});
