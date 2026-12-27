import { sync$ } from '@qwik.dev/core';

// Capture before loading the handler or waiting for the consumer's callback.
export const capturePrimaryPointer = sync$(
  (event: PointerEvent, track: HTMLElement) => {
    if (event.isPrimary && event.button === 0) {
      track.setPointerCapture(event.pointerId);
    }
  }
);
