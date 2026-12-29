// Bundled into both component libraries. The CSS package needs no JS at runtime.
export function rangeStep(step) {
  if (String(step).toLowerCase() === 'any') return 'any';
  const size = Number(step);
  return Number.isFinite(size) && size > 0 ? size : 1;
}

// Preserve decimal ticks, including steps such as 1e-7. Binary division can
// round a midpoint down or drop the last tick when max is a multiple of step.
function decimal(value) {
  const [mantissa, exponent = '0'] = String(value).split('e');
  const digits = BigInt(mantissa.replace('.', ''));
  const power = Number(exponent) - (mantissa.split('.')[1]?.length ?? 0);
  return { digits, power };
}

function decimalUnits(...values) {
  const parts = values.map(decimal);
  const power = Math.min(...parts.map((part) => part.power));
  const units = parts.map(
    (part) => part.digits * 10n ** BigInt(part.power - power)
  );
  return { units, power };
}

// Number fields step from min, or from their initial value when min is omitted.
// The last reachable value may fall short of max, even when max is negative.
export function stepMaximum(max, base, step) {
  if (!Number.isFinite(max)) return max;
  const increment = rangeStep(step);
  if (increment === 'any') return max;
  const {
    units: [end, origin, size],
    power,
  } = decimalUnits(max, Number.isFinite(base) ? base : 0, increment);
  const remainder = (((end - origin) % size) + size) % size;
  return Number(`${end - remainder}e${power}`);
}

// Let the native field handle off-grid values and decimal arithmetic. Only
// dispatch an input event when the requested step changed the field.
export function stepInput(input, direction) {
  if (
    !input ||
    input.disabled ||
    input.readOnly ||
    input.step.toLowerCase() === 'any' ||
    !direction
  )
    return;
  const previous = input.value;
  if (direction > 0) input.stepUp();
  else input.stepDown();
  if (input.value !== previous) {
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

export function rangeValue(value, min, max, step) {
  if (!Number.isFinite(value) || value <= min || max <= min) return min;
  const bounded = Math.min(value, max);
  if (step === 'any') return bounded;

  // Work in units of the smallest decimal place. Native ranges break ties
  // toward the higher tick and never advance past the final valid step.
  const {
    units: [start, end, size, target],
    power,
  } = decimalUnits(min, max, step, bounded);
  const nearest = (target - start + size / 2n) / size;
  const last = (end - start) / size;
  const tick = start + (nearest > last ? last : nearest) * size;
  return Number(`${tick}e${power}`);
}
