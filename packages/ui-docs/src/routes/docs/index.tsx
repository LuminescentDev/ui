import { component$ } from '@qwik.dev/core';
import type { DocumentHead } from '@qwik.dev/router';
import Readme from 'root/README.md';

import * as Docs from '~/components/docs';
import { Sidebar } from '@luminescent/ui-qwik';

export default component$(() => {
  return (
    <div class="flex min-h-dvh items-stretch gap-12 lg:pl-0 xl:gap-20 xl:pr-0">
      <Sidebar>
        <h3 q:slot="title" class="text-lg font-bold">
          Luminescent UI Documentation
        </h3>
        <div class="mt-2 flex gap-1">
          <a class="lum-btn lum-bg-blue/20 lum-btn-p-1 text-xs" href="/ai">
            🤖 AI Docs
          </a>
          <a
            class="lum-btn lum-bg-transparent lum-btn-p-1 text-xs"
            href="/llms.txt"
            target="_blank"
          >
            /llms.txt
          </a>
        </div>

        <h4 class="border-b-lum-border/10 mt-4 ml-2 border-b pb-2 text-lg font-bold">
          Tailwind Components
        </h4>
        <a class="lum-btn lum-bg-transparent" href="#classes">
          Classes
        </a>
        <a class="lum-btn lum-bg-transparent" href="#button">
          Button
        </a>
        <a class="lum-btn lum-bg-transparent" href="#card">
          Card
        </a>
        <a class="lum-btn lum-bg-transparent" href="#input">
          Input
        </a>

        <h4 class="border-b-lum-border/10 mt-4 ml-2 border-b pb-2 text-lg font-bold">
          Qwik Components
        </h4>
        <a class="lum-btn lum-bg-transparent" href="#anchor">
          Anchor
        </a>
        <a class="lum-btn lum-bg-transparent" href="#button-container">
          Button Container
        </a>
        <a class="lum-btn lum-bg-transparent" href="#color-picker">
          Color Picker
        </a>
        <a class="lum-btn lum-bg-transparent" href="#dropdown">
          Dropdown
        </a>
        <a class="lum-btn lum-bg-transparent" href="#dropdown-button">
          Dropdown Button
        </a>
        <a class="lum-btn lum-bg-transparent" href="#label">
          Label
        </a>
        <a class="lum-btn lum-bg-transparent" href="#nav">
          Nav
        </a>
        <a class="lum-btn lum-bg-transparent" href="#number-input">
          Number Input
        </a>
        <a class="lum-btn lum-bg-transparent" href="#range-input">
          Range Input
        </a>
        <a class="lum-btn lum-bg-transparent" href="#select-menu">
          Select Menu
        </a>
        <a class="lum-btn lum-bg-transparent" href="#sidebar">
          Sidebar
        </a>
        <a class="lum-btn lum-bg-transparent" href="#tabs">
          Tabs
        </a>
        <a class="lum-btn lum-bg-transparent" href="#toggle">
          Toggle
        </a>
        <a class="lum-btn lum-bg-transparent" href="#icons-logos">
          Icons & Logos
        </a>
      </Sidebar>
      <section class="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-32">
        <h1 q:slot="title" class="mb-10 text-5xl font-bold">
          Luminescent UI Documentation
        </h1>

        <h2 class="text-xl font-bold whitespace-nowrap text-white sm:text-2xl">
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
      <Sidebar
        class={{
          'border-r-0 border-l': true,
        }}
      >
        <h2
          q:slot="title"
          class="text-xl font-bold whitespace-nowrap text-white sm:text-2xl"
        >
          Settings
        </h2>
        <Docs.Settings />
      </Sidebar>
    </div>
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
