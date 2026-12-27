import { component$, useStore } from '@qwik.dev/core';
import {
  Anchor,
  SelectMenu,
  Toggle,
  ColorPicker as ColorPickerEl,
  type ColorPickerProps,
  Label,
} from '@luminescent/ui-qwik';

type PickerOptions = Pick<
  ColorPickerProps,
  'preview' | 'horizontal' | 'showInput' | 'opacity'
>;

export const ColorPicker = component$(({ id }: { id: string }) => {
  const store = useStore<PickerOptions>({ showInput: true });
  return (
    <div class="lum-card">
      <Anchor id={id}>
        <h2
          id={id}
          class="text-xl font-bold whitespace-nowrap text-white sm:text-2xl"
        >
          ColorPicker
        </h2>
      </Anchor>
      <div class="flex">
        <Label for="colorpicker-preview-dropdown" label="Preview">
          <SelectMenu
            id="colorpicker-preview"
            onChange$={(e, element) =>
              (store.preview = element.value as PickerOptions['preview'])
            }
            values={['left', 'right', 'top', 'bottom', 'full'].map(
              (preview) => ({
                name: preview,
                value: preview,
              })
            )}
            value={store.preview ?? 'left'}
          />
        </Label>
      </div>
      <Toggle
        id="colorpicker-horizontal"
        onInput$={(e, element) => (store.horizontal = element.checked)}
      >
        horizontal
      </Toggle>
      <Toggle
        id="colorpicker-showinput"
        checked={store.showInput}
        onInput$={(e, element) => (store.showInput = element.checked)}
      >
        showInput
      </Toggle>
      <Toggle
        id="colorpicker-opacity"
        onInput$={(e, element) => (store.opacity = element.checked)}
      >
        opacity
      </Toggle>
      <div class="flex">
        <ColorPickerEl
          id="color-picker-example"
          preview={store.preview}
          horizontal={store.horizontal}
          showInput={store.showInput}
          opacity={store.opacity}
          onInput$={() => {}}
        />
      </div>
      <textarea
        class="lum-input h-32"
        aria-label="Color picker example"
        readOnly
        onFocus$={(_, field) => field.select()}
        value={`<ColorPicker${store.preview ? ` preview="${store.preview}"` : ''}${store.horizontal ? ' horizontal' : ''}${store.showInput ? '' : ' showInput={false}'}${store.opacity ? ' opacity' : ''} />`}
      />
    </div>
  );
});
