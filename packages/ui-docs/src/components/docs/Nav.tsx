import { component$, useStore } from '@qwik.dev/core';
import { Anchor, Dropdown, Nav as NavEl, Toggle } from '@luminescent/ui-qwik';

interface navOptions {
  fixed?: boolean;
  floating?: boolean;
  nohamburger?: boolean;
  colorClass?: string;
}

export const Nav = component$(({ id }: { id: string }) => {
  const store = useStore<navOptions>({});
  return (
    <div class="lum-card">
      <Anchor id={id}>
        <h2
          id={id}
          class="text-xl font-bold whitespace-nowrap text-white sm:text-2xl"
        >
          Nav
        </h2>
      </Anchor>
      <Toggle
        id="nav-fixed"
        onChange$={(e, element) => (store.fixed = element.checked)}
      >
        fixed
      </Toggle>
      <Toggle
        id="nav-floating"
        onChange$={(e, element) => (store.floating = element.checked)}
      >
        floating
      </Toggle>
      <Toggle
        id="nav-nohamburger"
        onChange$={(e, element) => (store.nohamburger = element.checked)}
      >
        nohamburger
      </Toggle>
      <label for="nav-colorclass">colorClass</label>
      <input
        id="nav-colorclass"
        class="lum-input"
        onInput$={(e, el) => (store.colorClass = el.value)}
        value={store.colorClass}
        placeholder="lum-bg-lum-card-bg"
      />
      <div class="lum-card relative h-40 transform-gpu overflow-auto max-sm:p-2">
        <NavEl
          floating={store.floating}
          fixed={store.fixed}
          nohamburger={store.nohamburger}
          colorClass={store.colorClass}
        >
          <button q:slot="start" class="lum-btn lum-bg-transparent">
            Brand
          </button>

          <button
            q:slot="center"
            class="lum-btn lum-bg-transparent hidden sm:flex"
          >
            Center Button
          </button>

          <Dropdown
            id="nav-dropdown"
            hover
            q:slot="end"
            class={{ 'lum-bg-transparent hidden sm:flex': true }}
          >
            <span q:slot="dropdown">Dropdown</span>
            <button class="lum-btn lum-bg-transparent rounded-lum-1">
              Option 1
            </button>
            <button class="lum-btn lum-bg-transparent rounded-lum-1">
              Option 2
            </button>
            <button class="lum-btn lum-bg-transparent rounded-lum-1">
              Option 3
            </button>
          </Dropdown>

          <button q:slot="hamburger" class="lum-btn lum-bg-transparent">
            hamburger button 1
          </button>
          <button q:slot="hamburger" class="lum-btn lum-bg-transparent">
            hamburger button 2
          </button>
          <h3
            q:slot="hamburger"
            class="text-lum-text-secondary mx-4 border-b border-gray-700 py-2"
          >
            Dropdown
          </h3>
          <button q:slot="hamburger" class="lum-btn lum-bg-transparent">
            Option 1
          </button>
          <button q:slot="hamburger" class="lum-btn lum-bg-transparent">
            Option 2
          </button>
          <button q:slot="hamburger" class="lum-btn lum-bg-transparent">
            Option 3
          </button>

          <button q:slot="mobile" class="lum-btn lum-bg-transparent">
            Mobile 1
          </button>
          <button q:slot="mobile" class="lum-btn lum-bg-transparent">
            Mobile 2
          </button>
          <button q:slot="mobile" class="lum-btn lum-bg-transparent">
            Mobile 3
          </button>
        </NavEl>
      </div>
      <textarea
        class="lum-input h-32"
        value={`
<Nav${store.floating ? ' floating' : ''}${store.fixed ? ' fixed' : ''}${store.colorClass ? ` colorClass="${store.colorClass}"` : ''}>

  <button q:slot="start" class={'lum-btn lum-bg-transparent'}>
    Brand
  </button>

  <button q:slot="center" class={'lum-btn hidden sm:flex lum-bg-transparent'}>
    Center button
  </button>

  <Dropdown
    id="nav-dropdown"
    hover
    q:slot="end"
    class={{ 'lum-bg-transparent hidden sm:flex': true }}
  >
    <span q:slot="dropdown">Dropdown</span>
    <button class="lum-btn lum-bg-transparent rounded-lum-1">
      Option 1
    </button>
    <button class="lum-btn lum-bg-transparent rounded-lum-1">
      Option 2
    </button>
    <button class="lum-btn lum-bg-transparent rounded-lum-1">
      Option 3
    </button>
  </Dropdown>

  <button class={'lum-btn lum-bg-transparent'} q:slot="hamburger">
    hamburger button 1
  </button>
  <button class={'lum-btn lum-bg-transparent'} q:slot="hamburger">
    hamburger button 2
  </button>
  <h3 q:slot="hamburger" class="mx-4 py-2 text-lum-text-secondary border-b border-gray-700">
    Dropdown
  </h3>
  <button class={'lum-btn lum-bg-transparent'} q:slot="hamburger">
    Option 1
  </button>
  <button class={'lum-btn lum-bg-transparent'} q:slot="hamburger">
    Option 2
  </button>
  <button class={'lum-btn lum-bg-transparent'} q:slot="hamburger">
    Option 3
  </button>

  <button class={'lum-btn lum-bg-transparent'} q:slot="mobile">
    Mobile 1
  </button>
  <button class={'lum-btn lum-bg-transparent'} q:slot="mobile">
    Mobile 2
  </button>
  <button class={'lum-btn lum-bg-transparent'} q:slot="mobile">
    Mobile 3
  </button>

</Nav>`}
      />
    </div>
  );
});
