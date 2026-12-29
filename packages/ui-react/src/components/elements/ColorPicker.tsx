import type React from 'react';
import { useState, useEffect } from 'react';
import { ShuffleIcon } from 'lucide-react';
import {
  getDragPosition,
  hexToRgba,
  hsvToRgb,
  rgbToHex,
  rgbToHsv,
  getBrightness,
} from '../../utils/color';
import {
  type ColorAxis,
  channelSlider,
  dragChannels,
  pickerState,
} from '../../../../ui/src/picker.mjs';
import { getClasses } from '../functions';

export interface ColorPickerProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'onInput'
> {
  onInput?: (color: string) => void;
  value?: string;
  colors?: string[];
  preview?: 'left' | 'right' | 'top' | 'bottom' | 'full';
  horizontal?: boolean;
  showInput?: boolean;
  opacity?: boolean;
}

export function ColorPicker({
  id,
  className,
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
  onInput,
  preview = 'left',
  horizontal,
  showInput = true,
  opacity,
  ...props
}: ColorPickerProps) {
  const height = 150;
  const width = height - 25;

  const [color, setColor] = useState(() =>
    pickerState(value, rgbToHsv(hexToRgba(value)))
  );
  const colorValue = color.value;
  const hueColor = rgbToHex(hsvToRgb({ h: color.h, s: 1, v: 1 }));

  useEffect(() => {
    setColor((current) =>
      current.value === value
        ? current
        : pickerState(value, rgbToHsv(hexToRgba(value)), current)
    );
  }, [value]);

  const updateColor = (newColor: string) => {
    if (!/^#[0-9a-f]{0,8}$/i.test(newColor)) return;
    setColor(pickerState(newColor, rgbToHsv(hexToRgba(newColor)), color));
    onInput?.(newColor);
  };

  const setChannels = (channels: Partial<Record<ColorAxis, number>>) => {
    const next = { ...color, ...channels };
    next.value = rgbToHex(hsvToRgb(next));
    setColor(next);
    onInput?.(next.value);
  };

  const handlePointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = event.currentTarget;
    const position = getDragPosition(event, track);
    if (!position) return;
    const channels = dragChannels(track.getAttribute('data-channel'), position);
    if (!channels) return;
    if (event.type === 'pointerdown') {
      event.preventDefault();
      track.setPointerCapture(event.pointerId);
    }
    setChannels(channels);
  };

  const slider = (axis: ColorAxis) => {
    const props = channelSlider(axis, color);
    return (
      <span className="pointer-events-none absolute inset-0 rounded-sm">
        <input
          type="range"
          className="peer sr-only"
          {...props}
          onChange={(e) =>
            setChannels({ [axis]: e.currentTarget.valueAsNumber / props.max })
          }
        />
        <span
          aria-hidden="true"
          className="peer-focus-visible:outline-lum-accent absolute inset-0 z-10 hidden rounded-sm peer-focus-visible:block peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2"
        >
          <span
            className={`absolute bottom-full mb-1 rounded-sm bg-black px-1 text-xs whitespace-nowrap text-white ${axis === 'h' ? 'right-0' : 'left-0'}`}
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
      id={id}
      className={getClasses({
        'lum-card gap-4 p-4': true,
        'flex-col': !horizontal,
        'flex-row': horizontal,
        [className ?? '']: !!className,
      })}
    >
      <div className="flex gap-2">
        <div
          className="relative cursor-pointer rounded-sm"
          style={{
            touchAction: 'none',
            width: `${width}px`,
            height: `${height}px`,
            backgroundColor: hueColor,
          }}
          data-channel="saturation"
          onPointerDown={handlePointer}
          onPointerMove={handlePointer}
        >
          {slider('s')}
          {slider('v')}
          <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
          <div
            className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm"
            style={{
              left: `${color.s * 100}%`,
              top: `${(1 - color.v) * 100}%`,
              backgroundColor: colorValue,
            }}
          />
        </div>

        <div
          className="relative h-full w-5 cursor-pointer rounded-sm"
          style={{
            touchAction: 'none',
            height: `${height}px`,
            background:
              'linear-gradient(to bottom, #ff0000, #ff00ff, #0000ff, #00ffff, #00ff00, #ffff00, #ff0000)',
          }}
          data-channel="hue"
          onPointerDown={handlePointer}
          onPointerMove={handlePointer}
        >
          {slider('h')}
          <div
            className="absolute left-0 h-1.5 w-full -translate-y-1/2 rounded-sm border border-white bg-black/40 shadow-sm"
            style={{ top: `${(1 - color.h) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex w-37.5 flex-col gap-2">
        {opacity && (
          <div
            className="relative h-2 w-full cursor-pointer rounded-md border border-gray-700"
            style={{
              touchAction: 'none',
              background: `linear-gradient(to right, ${rgbToHex(hsvToRgb({ ...color, a: 1 }))}, transparent), repeating-conic-gradient(#ccc 0% 25%, white 0% 50%) 0 / 8px 8px`,
            }}
            data-channel="opacity"
            onPointerDown={handlePointer}
            onPointerMove={handlePointer}
          >
            {slider('a')}
            <div
              className="absolute -top-1 h-4 w-4 -translate-x-1/2 rounded-full border border-white"
              style={{
                left: `${(1 - color.a) * 100}%`,
                backgroundColor: colorValue,
              }}
            />
          </div>
        )}
        {showInput && (
          <div
            className={getClasses({
              'flex gap-1': true,
              'flex-row': preview === 'left' || preview === 'full',
              'flex-row-reverse': preview === 'right',
              'flex-col': preview === 'top',
              'flex-col-reverse': preview === 'bottom',
            })}
          >
            {preview !== 'full' && (
              <div
                className={getClasses({
                  'rounded-sm border border-gray-700': true,
                  'w-8 shrink-0': preview === 'left' || preview === 'right',
                  'h-3 w-full': preview === 'top' || preview === 'bottom',
                })}
                style={{ backgroundColor: colorValue }}
              />
            )}
            <input
              type="text"
              className="lum-input lum-input-p-1 text-lum-text w-full rounded-sm text-center text-sm"
              value={colorValue}
              aria-label="Hex color"
              style={
                preview === 'full'
                  ? {
                      backgroundColor: colorValue,
                      color:
                        getBrightness(hexToRgba(colorValue)) > 0.5
                          ? 'black'
                          : 'white',
                    }
                  : undefined
              }
              onChange={(e) => updateColor(e.target.value)}
            />
          </div>
        )}
        <div className="flex flex-wrap gap-1.5 pt-1">
          <button
            type="button"
            className="lum-btn rounded-sm p-1.5"
            aria-label="Randomize color"
            onClick={() => {
              const randomHex =
                '#' +
                Math.floor(Math.random() * 0x1000000)
                  .toString(16)
                  .padStart(6, '0')
                  .toUpperCase();
              updateColor(randomHex);
            }}
          >
            <ShuffleIcon size={16} />
          </button>
          {colors && colors.length > 0 && (
            <>
              {colors.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Select ${c}`}
                  aria-pressed={c.toLowerCase() === colorValue.toLowerCase()}
                  className="h-5 w-5 rounded-sm border border-black/20 transition-transform hover:scale-110"
                  style={{ backgroundColor: c }}
                  onClick={() => updateColor(c)}
                />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
