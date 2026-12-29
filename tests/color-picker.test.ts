import { expect, it } from 'vite-plus/test';
import {
  channelSlider,
  dragChannels,
  pickerState,
} from '../packages/ui/src/picker.mjs';
import {
  hexToRgba,
  hsvToRgb,
  rgbToHex,
  rgbToHsv,
} from '../packages/ui-react/src/utils/color';

it('keeps a selected hue through a parent echo, an opacity change and a move off black', () => {
  const black = pickerState('#000000', rgbToHsv(hexToRgba('#000000')));
  const blue = { ...black, ...dragChannels('hue', { x: 0, y: 1 / 3 }) };
  const faded = { ...blue, ...dragChannels('opacity', { x: 0.01, y: 0 }) };
  faded.value = rgbToHex(hsvToRgb(faded));
  expect(faded.value).toBe('#000000FC');

  const echo = pickerState(
    '#000000fc',
    rgbToHsv(hexToRgba('#000000fc')),
    faded
  );
  expect(channelSlider('h', echo).value).toBe(240);
  const visible = {
    ...echo,
    ...dragChannels('saturation', { x: 0.8, y: 0.2 }),
  };
  expect(rgbToHex(hsvToRgb(visible))).toBe('#2929CCFC');
  expect(channelSlider('a', visible).value).toBe(99);
});

it('accepts an external color and keeps its exact alpha during color changes', () => {
  const initial = pickerState('#000', { h: 0, s: 0, v: 0 });
  expect(channelSlider('a', initial).value).toBe(100);
  const next = pickerState('#0F08', rgbToHsv(hexToRgba('#0F08')), initial);
  expect(channelSlider('h', next).value).toBe(120);
  expect(channelSlider('a', next).value).toBe(53);
  expect(rgbToHex(hsvToRgb({ ...next, h: 2 / 3 }))).toBe('#0000FF88');
});

it('keeps both red endpoints and maps every keyboard position to its own step', () => {
  const red = pickerState('#FF0000', { h: 0, s: 1, v: 1 });
  const top = { ...red, ...dragChannels('hue', { x: 0, y: 0 }) };
  expect(channelSlider('h', pickerState('#ff0000', red, top)).value).toBe(360);
  expect(channelSlider('h', red).value).toBe(0);
  for (const axis of ['h', 's', 'v', 'a'] as const) {
    const max = axis === 'h' ? 360 : 100;
    for (let n = 0; n <= max; n++) {
      expect(channelSlider(axis, { ...red, [axis]: n / max }).value).toBe(n);
    }
  }
  expect(dragChannels(null, { x: 1, y: 1 })).toBeUndefined();
});
