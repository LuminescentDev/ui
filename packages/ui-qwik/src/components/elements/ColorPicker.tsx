import type { PropsOf, QRL } from '@qwik.dev/core';
import { $, component$, sync$, useStore, useTask$ } from '@qwik.dev/core';
import {
  getBrightness,
  hexToRgba,
  hsvToRgb,
  rgbToHex,
  rgbToHsv,
  getDragPosition,
} from '../../utils/color';
import {
  type ColorAxis,
  channelSlider,
  dragChannels,
  pickerState,
} from '../../../../ui/src/picker.mjs';
import { capturePrimaryPointer } from '../../utils/pointer';
import { Shuffle } from '~/svg/Shuffle';
import { getClassObject } from '../functions';
import { afterFormReset } from '../functions/afterFormReset';

// The first lazy handler can run after a whole drag or several key presses.
// Keep each event's value and capture status at the time it was dispatched.
type PickerInput = Event & { lumPickerValue?: string };
type PickerMove = PointerEvent & { lumPickerCaptured?: boolean };

const recordValue = sync$((event: PickerInput, input: HTMLInputElement) => {
  event.lumPickerValue = input.value;
});

const recordCapture = sync$((event: PickerMove, track: HTMLElement) => {
  event.lumPickerCaptured = track.hasPointerCapture(event.pointerId);
});

export interface ColorPickerProps extends Omit<PropsOf<'div'>, 'onInput$'> {
  onInput$?: QRL<(color: string) => void>;
  value?: string;
  colors?: string[];
  preview?: 'left' | 'right' | 'top' | 'bottom' | 'full';
  horizontal?: boolean;
  showInput?: boolean;
  opacity?: boolean;
}

export const ColorPicker = component$<ColorPickerProps>(
  ({
    id,
    class: Class,
    value = '#000000',
    colors = [
      '#FAEDCB',
      '#C9E4DE',
      '#C6DEF1',
      '#DBCDF0',
      '#F2C6DE',
      '#FCD05C',
      '#5FE2C5',
      '#4498DB',
      '#9863E7',
      '#E43A96',
      '#000000',
      '#555555',
      '#AAAAAA',
      '#FFFFFF',
    ],
    onInput$,
    preview = 'left',
    horizontal,
    showInput = true,
    opacity,
    ...props
  }) => {
    const store = useStore(() =>
      pickerState(value, rgbToHsv(hexToRgba(value)))
    );
    const hueColor = rgbToHex(hsvToRgb({ h: store.h, s: 1, v: 1 }));

    useTask$(({ track }) => {
      const next = track(() => value);
      if (next !== store.value) {
        Object.assign(
          store,
          pickerState(next, rgbToHsv(hexToRgba(next)), store)
        );
      }
    });

    const setColor = $(async (color: string) => {
      if (!/^#[0-9a-f]{0,8}$/i.test(color)) return;
      Object.assign(
        store,
        pickerState(color, rgbToHsv(hexToRgba(color)), store)
      );
      await onInput$?.(color);
    });

    const setChannels = $(
      async (channels: Partial<Record<ColorAxis, number>>) => {
        Object.assign(store, channels);
        store.value = rgbToHex(hsvToRgb(store));
        await onInput$?.(store.value);
      }
    );

    const handlePointer = $(
      async (event: PickerMove, track: HTMLDivElement) => {
        const position = getDragPosition(event, track, event.lumPickerCaptured);
        if (!position) return;
        const channels = dragChannels(
          track.getAttribute('data-channel'),
          position
        );
        if (channels) await setChannels(channels);
      }
    );

    const slider = (axis: ColorAxis) => {
      const props = channelSlider(axis, store);
      return (
        <span class="pointer-events-none absolute inset-0 rounded-sm">
          <input
            type="range"
            class="peer sr-only"
            {...props}
            document:onReset$={(event, input) => {
              afterFormReset(event, input, () => {
                input.valueAsNumber = channelSlider(axis, store).value;
              });
            }}
            onInput$={[
              recordValue,
              $((event: PickerInput, input: HTMLInputElement) =>
                setChannels({
                  [axis]:
                    Number(event.lumPickerValue ?? input.value) / props.max,
                })
              ),
            ]}
          />
          <span
            aria-hidden="true"
            class="peer-focus-visible:outline-lum-accent absolute inset-0 z-10 hidden rounded-sm peer-focus-visible:block peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2"
          >
            <span
              class={`absolute bottom-full mb-1 rounded-sm bg-black px-1 text-xs whitespace-nowrap text-white ${axis === 'h' ? 'right-0' : 'left-0'}`}
            >
              {props['aria-label']} {props['aria-valuetext']}
            </span>
          </span>
        </span>
      );
    };

    return (
      <div
        {...props}
        class={{
          'lum-card p-4': true,
          'flex-col': !horizontal,
          'grid grid-flow-col grid-cols-[max-content_max-content] items-start':
            horizontal,
          'grid-rows-[max-content_auto]': horizontal && opacity,
          ...getClassObject(Class),
        }}
        id={id}
        onInput$={async (e, el) => {
          if (e.target !== el || !el.dataset.value) return;
          await setColor(el.dataset.value);
        }}
      >
        <div class="flex gap-4">
          <div
            class="relative h-37.5 w-31.25 rounded-md"
            style={{
              touchAction: 'none',
              background: `linear-gradient(to right, #FFFFFF, ${hueColor})`,
            }}
            data-channel="saturation"
            onPointerDown$={[capturePrimaryPointer, handlePointer]}
            onPointerMove$={[recordCapture, handlePointer]}
            preventdefault:pointerdown
          >
            {slider('s')}
            {slider('v')}
            <div class="h-37.5 w-31.25 rounded-md border border-gray-700 bg-linear-to-b from-transparent to-black" />
            <div
              class={{
                'lum-bg absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-md border drop-shadow-lg': true,
              }}
              style={{
                '--bg-color': store.value,
                left: `${store.s * 100}%`,
                top: `${(1 - store.v) * 100}%`,
              }}
            />
          </div>
          <div
            class="relative h-37.5 w-2 rounded-md border border-gray-700"
            style={{
              touchAction: 'none',
              background:
                'linear-gradient(to bottom, #ff0000, #ff00ff, #0000ff, #00ffff, #00ff00, #ffff00, #ff0000)',
            }}
            data-channel="hue"
            onPointerDown$={[capturePrimaryPointer, handlePointer]}
            onPointerMove$={[recordCapture, handlePointer]}
            preventdefault:pointerdown
          >
            {slider('h')}
            <div
              class="lum-bg! absolute -left-1.25 h-4 w-4 -translate-y-1/2 rounded-md bg-[#ff0000]"
              style={{
                top: `${(1 - store.h) * 100}%`,
                '--bg-color': hueColor,
              }}
            />
          </div>
        </div>
        {opacity && (
          <div
            class="relative h-2 w-full rounded-md"
            data-channel="opacity"
            onPointerDown$={[capturePrimaryPointer, handlePointer]}
            onPointerMove$={[recordCapture, handlePointer]}
            preventdefault:pointerdown
            style={{
              touchAction: 'none',
              backgroundColor: 'white',
              backgroundImage: `
                linear-gradient(45deg, #ccc 25%, transparent 25%), 
                linear-gradient(135deg, #ccc 25%, transparent 25%),
                linear-gradient(45deg, transparent 75%, #ccc 75%),
                linear-gradient(135deg, transparent 75%, #ccc 75%);
              `,
              backgroundSize: '8px 8px',
              backgroundPosition: '0 0, 4px 0, 4px -4px, 0 4px',
            }}
          >
            {slider('a')}
            <div
              class="absolute inset-0 h-2 w-full rounded-md border border-gray-700"
              style={{
                background: `linear-gradient(to right, ${rgbToHex(hsvToRgb({ ...store, a: 1 }))}, transparent)`,
              }}
            />
            <div
              class="absolute -bottom-1.25 h-4 w-4 -translate-x-1/2 rounded-md"
              style={{
                left: `${(1 - store.a) * 100}%`,
                backgroundColor: store.value,
                backgroundImage: `
                  linear-gradient(45deg, #ccc4 25%, transparent 25%), 
                  linear-gradient(135deg, #ccc4 25%, transparent 25%),
                  linear-gradient(45deg, transparent 75%, #ccc4 75%),
                  linear-gradient(135deg, transparent 75%, #ccc4 75%);
                `,
                backgroundSize: '8px 8px',
                backgroundPosition: '0 0, 4px 0, 4px -4px, 0 4px',
              }}
            />
          </div>
        )}
        <div
          class={{
            'flex w-37.5 flex-wrap justify-between gap-1': true,
            'row-span-2': horizontal && opacity,
          }}
        >
          {showInput && (
            <div
              class={{
                'mb-2 flex w-37.5 border-b border-b-gray-700 pb-3': true,
                'flex-row gap-1': preview == 'left',
                'flex-row-reverse gap-1': preview == 'right',
                'flex-col': preview == 'top',
                'flex-col-reverse': preview == 'bottom',
              }}
            >
              {preview != 'full' && (
                <div
                  class={{
                    'rounded-sm border border-gray-700': true,
                    'aspect-square h-full':
                      preview == 'left' || preview == 'right',
                    'h-3 w-full': preview == 'top' || preview == 'bottom',
                    'rounded-b-none': preview == 'top',
                    'rounded-t-none': preview == 'bottom',
                  }}
                  style={{
                    backgroundColor: `${store.value}`,
                  }}
                ></div>
              )}
              <input
                class={{
                  'lum-input w-full rounded-sm p-1 text-xs': true,
                  'rounded-t-none border-t-0': preview == 'top',
                  'rounded-b-none border-b-0': preview == 'bottom',
                }}
                aria-label="Hex color"
                value={store.value}
                document:onReset$={(event, input) => {
                  afterFormReset(event, input, () => {
                    input.value = store.value;
                  });
                }}
                style={
                  preview == 'full'
                    ? {
                        backgroundColor: `${store.value}`,
                        color:
                          getBrightness(hexToRgba(store.value)) > 0.5
                            ? 'black'
                            : 'white',
                      }
                    : {}
                }
                onInput$={[
                  recordValue,
                  $((event: PickerInput, input: HTMLInputElement) =>
                    setColor(event.lumPickerValue ?? input.value)
                  ),
                ]}
              />
            </div>
          )}
          {colors.map((color, i) => {
            const selected = color.toLowerCase() === store.value.toLowerCase();
            return (
              <button
                type="button"
                key={i}
                name={color}
                aria-label={`Select ${color}`}
                aria-pressed={selected}
                class={{
                  'lum-btn lum-bg h-[1.6rem] w-[1.6rem] rounded-sm p-0 hover:brightness-150': true,
                  'border-lum-accent': selected,
                }}
                style={{
                  '--bg-color': color,
                }}
                onClick$={async () => {
                  await setColor(color);
                }}
              ></button>
            );
          })}
          <button
            type="button"
            class="lum-btn h-[1.6rem] w-[1.6rem] rounded-sm p-0.5"
            name="Randomize"
            aria-label="Randomize color"
            onClick$={async () => {
              const color = `#${Math.floor(Math.random() * 0x1000000)
                .toString(16)
                .padStart(6, '0')}`;
              await setColor(color);
            }}
          >
            <Shuffle class="text-lum-text p-0.5 pl-0.5" />
          </button>
        </div>
      </div>
    );
  }
);
