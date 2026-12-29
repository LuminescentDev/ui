// Keep the precise positions when a controlled picker echoes the same hex.
// A round trip through RGB loses saturation at black and hue at any gray.
export function pickerState(value, hsv, previous) {
  if (previous && value.toLowerCase() === previous.value.toLowerCase()) {
    return { ...previous, value };
  }
  return { value, h: hsv.h, s: hsv.s, v: hsv.v, a: hsv.a ?? 1 };
}

export function dragChannels(channel, { x, y }) {
  switch (channel) {
    case 'saturation':
      return { s: x, v: 1 - y };
    case 'hue':
      return { h: 1 - y };
    case 'opacity':
      return { a: 1 - x };
  }
}

const labels = { h: 'Hue', s: 'Saturation', v: 'Brightness', a: 'Opacity' };

export function channelSlider(axis, color) {
  const max = axis === 'h' ? 360 : 100;
  const value = Math.round(color[axis] * max);
  const vertical = axis === 'v' || axis === 'h';
  return {
    min: 0,
    max,
    value,
    'aria-label': labels[axis],
    'aria-valuetext': value + (axis === 'h' ? '°' : '%'),
    // The two vertical tracks increase upwards. Opacity increases to
    // the left. These directions follow the gradients in any locale.
    dir: axis === 's' ? 'ltr' : 'rtl',
    style: vertical ? { writingMode: 'vertical-lr' } : undefined,
  };
}
