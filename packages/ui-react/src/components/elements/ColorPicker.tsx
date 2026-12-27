import type React from 'react';
import { useState, useEffect } from 'react';
import { ShuffleIcon } from 'lucide-react';
import {
  clamp,
  getDragPosition,
  hexToRgba,
  hsvToRgb,
  rgbToHex,
  rgbToHsv,
  getBrightness,
} from '../../utils/color';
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
  const maxHue = height - 2;

  const [colorValue, setColorValue] = useState(value);
  const hsvColor = rgbToHsv(hexToRgba(colorValue));

  const [huePos, setHuePos] = useState(hsvColor.h * maxHue);
  const [hueColor, setHueColor] = useState(
    rgbToHex(hsvToRgb({ h: hsvColor.h, s: 1, v: 1 }))
  );
  const [bPos, setBPos] = useState((1 - hsvColor.v) * maxHue);
  const [sPos, setSPos] = useState(hsvColor.s * width);

  useEffect(() => {
    // A parent echoing our RGB value cannot restore the hue of black or gray.
    if (value === colorValue) return;
    setColorValue(value);
    const hsv = rgbToHsv(hexToRgba(value));
    setHuePos(hsv.h * maxHue);
    setHueColor(rgbToHex(hsvToRgb({ h: hsv.h, s: 1, v: 1, a: hsv.a })));
    setSPos(hsv.s * width);
    setBPos((1 - hsv.v) * maxHue);
  }, [value, maxHue, width]);

  const updateColor = (newColor: string) => {
    if (!/^#[0-9a-f]{0,8}$/i.test(newColor)) return;
    setColorValue(newColor);
    const hsv = rgbToHsv(hexToRgba(newColor));
    setHuePos(hsv.h * maxHue);
    setHueColor(rgbToHex(hsvToRgb({ h: hsv.h, s: 1, v: 1, a: hsv.a })));
    setSPos(hsv.s * width);
    setBPos((1 - hsv.v) * maxHue);
    if (onInput) onInput(newColor);
  };

  const handlePointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = event.currentTarget;
    const position = getDragPosition(event, track);
    if (!position) return;
    if (event.type === 'pointerdown') {
      event.preventDefault();
      track.setPointerCapture(event.pointerId);
    }

    // Keep the chosen hue even when black or gray has no RGB hue.
    const hsv = {
      h: huePos / maxHue,
      s: sPos / width,
      v: 1 - bPos / maxHue,
      a: hsvColor.a,
    };
    const { x, y } = position;
    switch (track.getAttribute('data-channel')) {
      case 'hue':
        hsv.h = 1 - y;
        setHuePos(hsv.h * maxHue);
        setHueColor(rgbToHex(hsvToRgb({ h: hsv.h, s: 1, v: 1 })));
        break;
      case 'saturation':
        hsv.s = x;
        hsv.v = 1 - y;
        setSPos(x * width);
        setBPos(y * maxHue);
        break;
      case 'opacity':
        hsv.a = 1 - x;
        break;
    }
    const hex = rgbToHex(hsvToRgb(hsv));
    setColorValue(hex);
    onInput?.(hex);
  };

  return (
    <div
      {...props}
      id={id}
      className={getClasses({
        'lum-card touch-none gap-4 p-4': true,
        'flex-col': !horizontal,
        'flex-row': horizontal,
        [className ?? '']: !!className,
      })}
    >
      <div className="flex gap-2">
        <div
          className="relative cursor-pointer rounded-sm"
          style={{
            width: `${width}px`,
            height: `${height}px`,
            backgroundColor: hueColor,
          }}
          data-channel="saturation"
          onPointerDown={handlePointer}
          onPointerMove={handlePointer}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
          <div
            className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm"
            style={{
              left: `${sPos}px`,
              top: `${bPos}px`,
              backgroundColor: colorValue,
            }}
          />
        </div>

        <div
          className="relative h-full w-5 cursor-pointer rounded-sm"
          style={{
            height: `${height}px`,
            background:
              'linear-gradient(to bottom, #ff0000, #ff00ff, #0000ff, #00ffff, #00ff00, #ffff00, #ff0000)',
          }}
          data-channel="hue"
          onPointerDown={handlePointer}
          onPointerMove={handlePointer}
        >
          <div
            className="absolute left-0 h-1.5 w-full -translate-y-1/2 rounded-sm border border-white bg-black/40 shadow-sm"
            style={{ top: `${maxHue - huePos}px` }}
          />
        </div>
      </div>

      <div className="flex w-37.5 flex-col gap-2">
        {opacity && (
          <div
            role="slider"
            aria-label="Opacity"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round((hsvColor.a ?? 1) * 100)}
            tabIndex={0}
            className="relative h-2 w-full cursor-pointer rounded-md border border-gray-700"
            style={{
              background: `linear-gradient(to right, ${rgbToHex(hsvToRgb({ ...hsvColor, a: 1 }))}, transparent), repeating-conic-gradient(#ccc 0% 25%, white 0% 50%) 0 / 8px 8px`,
            }}
            data-channel="opacity"
            onPointerDown={handlePointer}
            onPointerMove={handlePointer}
            onKeyDown={(event) => {
              if (
                !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)
              )
                return;
              event.preventDefault();
              const a =
                event.key === 'Home'
                  ? 1
                  : event.key === 'End'
                    ? 0
                    : clamp(
                        (hsvColor.a ?? 1) +
                          (event.key === 'ArrowLeft' ? 0.01 : -0.01),
                        0,
                        1
                      );
              updateColor(rgbToHex(hsvToRgb({ ...hsvColor, a })));
            }}
          >
            <div
              className="absolute -top-1 h-4 w-4 -translate-x-1/2 rounded-full border border-white"
              style={{
                left: `${(1 - (hsvColor.a ?? 1)) * 100}%`,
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
