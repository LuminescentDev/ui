export type ColorAxis = 'h' | 's' | 'v' | 'a';
export type PickerColor = Record<ColorAxis, number> & { value: string };

export function pickerState(
  value: string,
  hsv: { h: number; s: number; v: number; a?: number },
  previous?: PickerColor
): PickerColor;
export function dragChannels(
  channel: string | null,
  position: { x: number; y: number }
): Partial<Record<ColorAxis, number>> | undefined;
export function channelSlider(
  axis: ColorAxis,
  color: PickerColor
): {
  min: number;
  max: number;
  value: number;
  'aria-label': string;
  'aria-valuetext': string;
  dir: 'ltr' | 'rtl';
  style: { writingMode: 'vertical-lr' } | undefined;
};
