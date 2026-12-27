import {
  component$,
  isBrowser,
  PropsOf,
  QRL,
  useSignal,
  useStore,
  useTask$,
} from '@qwik.dev/core';
import { ColorPicker, Label, NumberInput } from '@luminescent/ui-qwik';

interface ColorInputProps extends Omit<PropsOf<'input'>, 'onInput$'> {
  onInput$?: QRL<(newColor: string) => void>;
  color: string;
  opacity?: boolean;
  id: string;
}

const ColorInput = component$(
  ({ onInput$, color, opacity, id }: ColorInputProps) => {
    const open = useSignal(false);
    const container = useSignal<HTMLDivElement>();
    const trigger = useSignal<HTMLButtonElement>();

    useTask$(({ track, cleanup }) => {
      if (!track(() => open.value)) return;
      const root = container.value;
      if (!root) return;
      const doc = root.ownerDocument;
      const dismiss = (event: Event) => {
        if (!event.composedPath().includes(root)) open.value = false;
      };
      doc.addEventListener('pointerdown', dismiss);
      doc.addEventListener('focusin', dismiss);
      cleanup(() => {
        doc.removeEventListener('pointerdown', dismiss);
        doc.removeEventListener('focusin', dismiss);
      });
    });

    return (
      <div
        ref={container}
        class="relative flex gap-1"
        onKeyDown$={(event) => {
          if (event.key === 'Escape' && open.value) {
            open.value = false;
            trigger.value?.focus();
          }
        }}
      >
        <button
          ref={trigger}
          type="button"
          aria-label={`Choose ${id.replace(/-/g, ' ')}`}
          aria-expanded={open.value}
          aria-controls={open.value ? `${id}-popup` : undefined}
          class="rounded-lum lum-bg rounded-r-sm p-4"
          style={{ '--bg-color': color }}
          onClick$={() => {
            open.value = !open.value;
          }}
        />
        <input
          id={id}
          class="lum-input lum-input-p-1 rounded-l-sm"
          value={color}
          onClick$={() => {
            open.value = true;
          }}
          onInput$={async (_, field) => {
            open.value = false;
            await onInput$?.(field.value);
          }}
        />
        {open.value && (
          <div id={`${id}-popup`} class="absolute top-full left-0 z-1000 mt-2">
            <ColorPicker
              opacity={opacity}
              value={color}
              onInput$={onInput$}
              showInput={false}
            />
          </div>
        )}
      </div>
    );
  }
);

const defaults = {
  '--lum-border-radius': 0.5,
  '--lum-border-superellipse': 2,
  '--lum-border-mix': 20,
  '--lum-btn-p-x': 2,
  '--lum-input-p-x': 1.5,
  '--lum-depth': 0,
  '--lum-label-gap': 0.25,
  '--color-lum-border': 'var(--color-gray-300)',
  '--color-lum-card-bg': 'var(--color-gray-900)',
  '--color-lum-input-bg': 'var(--color-gray-800)',
  '--color-lum-input-hover-bg': 'var(--color-gray-700)',
  '--color-lum-accent': 'var(--color-blue-500)',
  '--color-lum-text': 'var(--color-gray-50)',
  '--color-lum-text-secondary': 'var(--color-gray-400)',
};

const units: Partial<Record<keyof typeof defaults, string>> = {
  '--lum-border-radius': 'rem',
  '--lum-label-gap': 'rem',
  '--lum-border-mix': '%',
};

export const Settings = component$(() => {
  const store = useStore({ ...defaults });
  const applied = useStore<Record<string, string | number>>(
    {},
    { reactive: false }
  );

  const original = useSignal<Record<string, [string, string]>>();

  // Register cleanup on the first edit, without rerunning it for every input.
  useTask$(({ track, cleanup }) => {
    const saved = track(() => original.value);
    if (!saved) return;
    cleanup(() => {
      for (const [key, [value, priority]] of Object.entries(saved)) {
        document.documentElement.style.setProperty(key, value, priority);
      }
    });
  });

  useTask$(({ track }) => {
    track(store);
    if (!isBrowser) return;

    for (const key of Object.keys(defaults) as (keyof typeof defaults)[]) {
      const value = store[key];
      if (value === (applied[key] ?? defaults[key])) continue;
      const style = document.documentElement.style;
      const saved = (original.value ??= {});
      saved[key] ??= [
        style.getPropertyValue(key),
        style.getPropertyPriority(key),
      ];
      style.setProperty(key, `${value}${units[key] ?? ''}`);
      applied[key] = value;
    }
  });

  return (
    <>
      <Label
        for="lum-border-radius"
        label={`--lum-border-radius: ${store['--lum-border-radius']}rem`}
      >
        <NumberInput
          id="lum-border-radius"
          step={0.125}
          onInput$={(e, el) => {
            store['--lum-border-radius'] = Number(el.value);
          }}
          input
          value={store['--lum-border-radius']}
        />
      </Label>

      <Label
        for="lum-border-superellipse"
        label={`--lum-border-superellipse: ${store['--lum-border-superellipse']}`}
      >
        <NumberInput
          id="lum-border-superellipse"
          step={0.5}
          onInput$={(e, el) => {
            store['--lum-border-superellipse'] = Number(el.value);
          }}
          input
          value={store['--lum-border-superellipse']}
        />
      </Label>

      <Label
        for="lum-border-mix"
        label={`--lum-border-mix: ${store['--lum-border-mix']}%`}
      >
        <NumberInput
          id="lum-border-mix"
          onInput$={(e, el) => {
            store['--lum-border-mix'] = Number(el.value);
          }}
          input
          value={store['--lum-border-mix']}
        />
      </Label>

      <Label
        for="lum-btn-p-x"
        label={`--lum-btn-p-x: ${store['--lum-btn-p-x']}`}
      >
        <NumberInput
          id="lum-btn-p-x"
          step={0.5}
          onInput$={(e, el) => {
            store['--lum-btn-p-x'] = Number(el.value);
          }}
          input
          value={store['--lum-btn-p-x']}
        />
      </Label>

      <Label
        for="lum-input-p-x"
        label={`--lum-input-p-x: ${store['--lum-input-p-x']}`}
      >
        <NumberInput
          id="lum-input-p-x"
          step={0.5}
          onInput$={(e, el) => {
            store['--lum-input-p-x'] = Number(el.value);
          }}
          input
          value={store['--lum-input-p-x']}
        />
      </Label>

      <Label
        for="lum-label-gap"
        label={`--lum-label-gap: ${store['--lum-label-gap']}rem`}
      >
        <NumberInput
          id="lum-label-gap"
          step={0.125}
          onInput$={(e, el) => {
            store['--lum-label-gap'] = Number(el.value);
          }}
          input
          value={store['--lum-label-gap']}
        />
      </Label>

      <Label for="lum-depth" label={`--lum-depth: ${store['--lum-depth']}`}>
        <NumberInput
          id="lum-depth"
          step={0.5}
          onInput$={(e, el) => {
            store['--lum-depth'] = Number(el.value);
          }}
          input
          value={store['--lum-depth']}
        />
      </Label>

      <Label for="border-color" label="color-lum-border">
        <ColorInput
          opacity
          color={store['--color-lum-border']}
          id="border-color"
          onInput$={(newColor) => {
            store['--color-lum-border'] = newColor;
          }}
        />
      </Label>

      <Label for="card-bg-color" label="color-lum-card-bg">
        <ColorInput
          opacity
          color={store['--color-lum-card-bg']}
          id="card-bg-color"
          onInput$={(newColor) => {
            store['--color-lum-card-bg'] = newColor;
          }}
        />
      </Label>

      <Label for="input-bg-color" label="color-lum-input-bg">
        <ColorInput
          opacity
          color={store['--color-lum-input-bg']}
          id="input-bg-color"
          onInput$={(newColor) => {
            store['--color-lum-input-bg'] = newColor;
          }}
        />
      </Label>

      <Label for="input-hover-bg-color" label="color-lum-input-hover-bg">
        <ColorInput
          opacity
          color={store['--color-lum-input-hover-bg']}
          id="input-hover-bg-color"
          onInput$={(newColor) => {
            store['--color-lum-input-hover-bg'] = newColor;
          }}
        />
      </Label>

      <Label for="accent-color" label="color-lum-accent">
        <ColorInput
          opacity
          color={store['--color-lum-accent']}
          id="accent-color"
          onInput$={(newColor) => {
            store['--color-lum-accent'] = newColor;
          }}
        />
      </Label>

      <Label for="text-color" label="color-lum-text">
        <ColorInput
          opacity
          color={store['--color-lum-text']}
          id="text-color"
          onInput$={(newColor) => {
            store['--color-lum-text'] = newColor;
          }}
        />
      </Label>

      <Label for="text-secondary-color" label="color-lum-text-secondary">
        <ColorInput
          opacity
          color={store['--color-lum-text-secondary']}
          id="text-secondary-color"
          onInput$={(newColor) => {
            store['--color-lum-text-secondary'] = newColor;
          }}
        />
      </Label>
    </>
  );
});
