import type { PropsOf, QRL } from '@qwik.dev/core';
import { $, component$, useStore, useTask$ } from '@qwik.dev/core';
import {
  getBrightness,
  hexToRgba,
  hsvToRgb,
  rgbToHex,
  rgbToHsv,
  getDragPosition,
} from '../../utils/color';
import { capturePrimaryPointer } from '../../utils/pointer';
import { Shuffle } from '~/svg/Shuffle';
import { getClassObject } from '../functions';

export interface ColorPickerProps extends Omit<PropsOf<'div'>, 'onInput$'> {
  onInput$?: QRL<(color: string) => void>;
  value?: string;
  colors?: string[];
  preview?: 'left' | 'right' | 'top' | 'bottom' | 'full';
  horizontal?: boolean;
  showInput?: boolean;
  opacity?: boolean;
}

const height = 150;
const width = height - 25;
const maxHue = height - 2;

function pickerState(value: string) {
  const { h, s, v, a = 1 } = rgbToHsv(hexToRgba(value));
  return {
    hue: {
      position: h * maxHue,
      color: rgbToHex(hsvToRgb({ h, s: 1, v: 1 })),
    },
    opacity: { position: (1 - a) * maxHue },
    bPosition: (1 - v) * maxHue,
    sPosition: s * width,
    value,
  };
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
    const store = useStore(() => pickerState(value));

    useTask$(({ track }) => {
      const next = track(() => value);
      // A parent echoing a drag must not reset the hue of a gray color.
      if (next !== store.value) Object.assign(store, pickerState(next));
    });

    const setColor = $(async (color: string) => {
      if (!/^#[0-9a-f]{0,8}$/i.test(color)) return;
      const hsv = rgbToHsv(hexToRgba(color));
      store.hue.position = hsv.h * maxHue;
      store.opacity.position = (1 - (hsv.a ?? 1)) * maxHue;
      store.hue.color = rgbToHex(hsvToRgb({ h: hsv.h, s: 1, v: 1, a: hsv.a }));
      store.sPosition = hsv.s * width;
      store.bPosition = (1 - hsv.v) * maxHue;

      store.value = color;
      await onInput$?.(store.value);
    });

    const handlePointer = $(
      async (event: PointerEvent, track: HTMLDivElement) => {
        const position = getDragPosition(event, track);
        if (!position) return;
        const { x, y } = position;
        switch (track.getAttribute('data-channel')) {
          case 'hue':
            store.hue.position = (1 - y) * maxHue;
            store.hue.color = rgbToHex(hsvToRgb({ h: 1 - y, s: 1, v: 1 }));
            break;
          case 'saturation':
            store.sPosition = x * width;
            store.bPosition = y * maxHue;
            break;
          case 'opacity':
            store.opacity.position = x * maxHue;
            break;
        }
        store.value = rgbToHex(
          hsvToRgb({
            h: store.hue.position / maxHue,
            s: store.sPosition / width,
            v: 1 - store.bPosition / maxHue,
            a: 1 - store.opacity.position / maxHue,
          })
        );
        await onInput$?.(store.value);
      }
    );

    return (
      <div
        {...props}
        class={{
          'lum-card touch-none p-4': true,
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
              background: `linear-gradient(to right, #FFFFFF, ${store.hue.color})`,
            }}
            data-channel="saturation"
            onPointerDown$={[capturePrimaryPointer, handlePointer]}
            onPointerMove$={handlePointer}
            preventdefault:pointerdown
          >
            <div class="h-37.5 w-31.25 rounded-md border border-gray-700 bg-linear-to-b from-transparent to-black" />
            <div
              class={{
                'lum-bg absolute -top-2 -left-2 h-4 w-4 rounded-md border drop-shadow-lg': true,
              }}
              style={{
                '--bg-color': store.value,
                transform: `translate(${store.sPosition}px, ${store.bPosition}px)`,
              }}
            />
          </div>
          <div
            class="relative h-37.5 w-2 rounded-md border border-gray-700"
            style={{
              background:
                'linear-gradient(to bottom, #ff0000, #ff00ff, #0000ff, #00ffff, #00ff00, #ffff00, #ff0000)',
            }}
            data-channel="hue"
            onPointerDown$={[capturePrimaryPointer, handlePointer]}
            onPointerMove$={handlePointer}
            preventdefault:pointerdown
          >
            <div
              class="lum-bg! absolute -bottom-2 -left-1.25 h-4 w-4 rounded-md bg-[#ff0000]"
              style={{
                transform: `translateY(${-store.hue.position}px)`,
                '--bg-color': store.hue.color,
              }}
            />
          </div>
        </div>
        {opacity && (
          <div
            class="relative h-2 w-full rounded-md"
            data-channel="opacity"
            onPointerDown$={[capturePrimaryPointer, handlePointer]}
            onPointerMove$={handlePointer}
            preventdefault:pointerdown
            style={{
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
            <input
              type="range"
              dir="rtl"
              class="peer sr-only"
              aria-label="Opacity"
              min={0}
              max={100}
              value={Math.round((hexToRgba(store.value).a ?? 1) * 100)}
              onInput$={async (_, input) => {
                const a = input.valueAsNumber / 100;
                store.opacity.position = (1 - a) * maxHue;
                store.value = rgbToHex({ ...hexToRgba(store.value), a });
                await onInput$?.(store.value);
              }}
            />
            <span class="peer-focus-visible:outline-lum-accent pointer-events-none absolute inset-0 rounded-md peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4" />
            <div
              class="absolute inset-0 h-2 w-full rounded-md border border-gray-700"
              style={{
                background: `linear-gradient(to right, ${store.value}, transparent)`,
              }}
            />
            <div
              class="absolute -bottom-1.25 h-4 w-4 -translate-x-1/2 rounded-md"
              style={{
                left: `${(store.opacity.position / maxHue) * 100}%`,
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
                onInput$={async (e, el) => {
                  await setColor(el.value);
                }}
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
