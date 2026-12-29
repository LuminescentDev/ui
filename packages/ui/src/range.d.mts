export function rangeStep(step: string | number): number | 'any';
export function stepMaximum(
  max: number | undefined,
  base: number,
  step: number
): number | undefined;
export function stepInput(
  input: HTMLInputElement | null,
  direction: 1 | -1
): void;
export function rangeValue(
  value: number,
  min: number,
  max: number,
  step: number | 'any'
): number;
