import { component$ } from '@qwik.dev/core';
import type { DocumentHead } from '@qwik.dev/router';
import Readme from 'root/README.md';

import * as Docs from '~/components/docs';

export default component$(() => {
  return (
    <section class="flex min-w-0 flex-col gap-4 [&_.lum-input]:wrap-anywhere [&_h2]:whitespace-normal [&_input]:max-w-full [&_input]:min-w-0 [&>.lum-card]:min-w-0 max-sm:[&>.lum-card]:p-3 [&>.lum-card>div]:max-w-full">
      <h2
        id="get-started"
        class="text-xl font-bold whitespace-nowrap text-white sm:text-2xl"
      >
        Get Started
      </h2>
      <div class="lum-card border-gradient-1 before:from-luminescent-200 before:to-luminescent-800 markdown nerfed-markdown">
        <Readme />
      </div>

      <h2 class="mt-6 mb-2 text-xl font-bold sm:text-2xl">
        Luminescent UI Tailwind Components
      </h2>
      <Docs.LumClasses id="classes" />
      <Docs.LumBtn id="button" />
      <Docs.LumCard id="card" />
      <Docs.LumInput id="input" />

      <h2 class="mt-6 mb-2 text-xl font-bold sm:text-2xl">
        Luminescent UI Qwik Components
      </h2>
      <Docs.Anchor id="anchor" />
      <Docs.ButtonContainer id="button-container" />
      <Docs.ColorPicker id="color-picker" />
      <Docs.Dropdown id="dropdown" />
      <Docs.DropdownButton id="dropdown-button" />
      <Docs.Label id="label" />
      <Docs.Nav id="nav" />
      <Docs.NumberInput id="number-input" />
      <Docs.RangeInput id="range-input" />
      <Docs.SelectMenu id="select-menu" />
      <Docs.Sidebar id="sidebar" />
      <Docs.Tabs id="tabs" />
      <Docs.Toggle id="toggle" />
      <Docs.IconsLogos id="icons-logos" />
    </section>
  );
});

export const head: DocumentHead = {
  title: 'Luminescent UI Docs',
  meta: [
    {
      name: 'description',
      content: 'Luminescent UI components documentation',
    },
  ],
};
