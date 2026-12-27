import { describe, expect, it } from 'vite-plus/test';
import * as qwik from '../packages/ui-qwik/src/utils/color';
import * as react from '../packages/ui-react/src/utils/color';

describe.each([
  ['Qwik', qwik],
  ['React', react],
] as const)(
  '%s color conversion',
  (_, { hexToRgba, rgbToHex, rgbToHsv, hsvToRgb }) => {
    it.each([
      ['#00000000', '#00000000'],
      ['#00ff0080', '#00FF0080'],
      ['0000FFFF', '#0000FF'],
      ['#ff000080', '#FF000080'],
      ['#00ffff', '#00FFFF'],
      ['#ABC', '#AABBCC'],
      ['#0f08', '#00FF0088'],
    ])('preserves the channels of %s through HSV', (input, expected) => {
      expect(rgbToHex(hsvToRgb(rgbToHsv(hexToRgba(input))))).toBe(expected);
    });

    it('distinguishes transparent black from opaque black', () => {
      expect(hexToRgba('#00000000')).toEqual({ r: 0, g: 0, b: 0, a: 0 });
      expect(hexToRgba('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    });
  }
);
