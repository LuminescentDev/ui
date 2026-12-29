export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function getDragPosition(
  event: Pick<
    PointerEvent,
    'type' | 'button' | 'isPrimary' | 'pointerId' | 'clientX' | 'clientY'
  >,
  track: {
    hasPointerCapture(id: number): boolean;
    getBoundingClientRect(): Pick<DOMRect, 'top' | 'left' | 'width' | 'height'>;
  },
  captured?: boolean
) {
  if (!event.isPrimary) return;
  if (
    event.type === 'pointerdown'
      ? event.button !== 0
      : !(captured ?? track.hasPointerCapture(event.pointerId))
  )
    return;

  const { left, top, width, height } = track.getBoundingClientRect();
  if (!width || !height) return;
  return {
    x: clamp((event.clientX - left) / width, 0, 1),
    y: clamp((event.clientY - top) / height, 0, 1),
  };
}

export const pad2 = (c: string) => (c.length == 1 ? '0' + c : '' + c);

// Each member has a range of 0-1
export type RGBAColor = {
  r: number;
  g: number;
  b: number;
  a?: number;
};

// Each member has a range of 0-1
export type HSVAColor = {
  h: number;
  s: number;
  v: number;
  a?: number;
};

export function getBrightness(color: RGBAColor) {
  const { r, g, b } = color;
  return (r * 299 + g * 587 + b * 114) / 1000;
}

export function hexToRgba(hex: string): RGBAColor {
  let digits = hex.replace(/^#/, '');
  if (digits.length === 3 || digits.length === 4) {
    digits = digits.replace(/./g, '$&$&');
  }

  // Leading zeroes disappear when parsed, so only the length identifies RGBA.
  const hasAlpha = digits.length === 8;
  const num = parseInt(digits, 16);
  const rgb = hasAlpha ? num >>> 8 : num;
  const color: RGBAColor = {
    r: ((rgb >> 16) & 255) / 255,
    g: ((rgb >> 8) & 255) / 255,
    b: (rgb & 255) / 255,
  };
  if (hasAlpha) color.a = (num & 255) / 255;
  return color;
}

export function hexToRgbaD(hex: string): RGBAColor {
  console.log(hex);
  return hexToRgba(hex);
}

export function rgbToHex(color: RGBAColor) {
  const { r, g, b, a } = color;
  const hex = [
    '#',
    pad2(Math.round(r * 255).toString(16)),
    pad2(Math.round(g * 255).toString(16)),
    pad2(Math.round(b * 255).toString(16)),
    a !== undefined && a !== 1 ? pad2(Math.round(a * 255).toString(16)) : '',
  ];

  return hex.join('').toUpperCase();
}

export function hsvToRgb(color: HSVAColor): RGBAColor {
  let { h } = color;
  const { s, v, a } = color;

  h *= 6;

  const i = Math.floor(h);
  const f = h - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  const mod = i % 6;
  const r = [v, q, p, p, t, v][mod];
  const g = [t, v, v, q, p, p][mod];
  const b = [p, p, t, v, v, q][mod];

  return { r, g, b, a };
}

export function rgbToHsv(color: RGBAColor): HSVAColor {
  const { r, g, b, a } = color;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  let h = 0;

  if (max != min) {
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h, s, v, a };
}
