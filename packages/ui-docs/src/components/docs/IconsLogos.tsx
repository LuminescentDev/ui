import { component$, useSignal } from '@qwik.dev/core';
import * as icons from '@luminescent/icons-qwik';
import { Anchor, Label, RangeInput } from '@luminescent/ui-qwik';

export const IconsLogos = component$(({ id }: { id: string }) => {
  const selected = useSignal('Luminescent');
  const size = useSignal(32);

  return (
    <div class="lum-card">
      <Anchor id={id}>
        <h2
          id={id}
          class="text-xl font-bold whitespace-nowrap text-white sm:text-2xl"
        >
          Icons &amp; Logos
        </h2>
      </Anchor>
      <p>
        Install <code>pnpm add @luminescent/icons-qwik</code> in your Qwik app.
        Choose a logo and size to get its import and markup.
      </p>
      <Label for="icon-size" label={`Icon size (${size.value}px)`}>
        <RangeInput
          id="icon-size"
          min={16}
          max={64}
          step={4}
          value={size.value}
          onInput$={(_, element) => (size.value = element.valueAsNumber)}
        />
      </Label>
      <div class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
        {Object.entries(icons).map(([name, Icon]) => (
          <button
            key={name}
            type="button"
            aria-pressed={selected.value === name}
            class={{
              'lum-btn min-w-0 flex-col justify-center gap-2 p-3': true,
              'lum-bg-lum-accent': selected.value === name,
            }}
            onClick$={() => (selected.value = name)}
          >
            <span class="flex h-16 w-full items-center justify-center">
              <Icon size={size.value} class="max-w-full" aria-hidden="true" />
            </span>
            <span class="max-w-full truncate text-sm">{name}</span>
          </button>
        ))}
      </div>
      <Label for="icon-usage" label={`Use ${selected.value} in Qwik`}>
        <textarea
          id="icon-usage"
          readOnly
          rows={3}
          class="lum-input w-full font-mono text-sm"
          value={`import { ${selected.value} } from '@luminescent/icons-qwik';\n\n<${selected.value} size={${size.value}} />`}
          onFocus$={(_, element) => element.select()}
        />
      </Label>
    </div>
  );
});
