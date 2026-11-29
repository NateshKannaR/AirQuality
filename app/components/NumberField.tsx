import { memo, useId } from 'react';

/**
 * Accessible memoized numeric input field bound to a label via React useId.
 * Allows clearing during typing and clamps out-of-range or empty values on blur.
 */
export const NumberField = memo(function NumberField({
  label,
  value,
  set,
  max,
  min = 0,
  step = 1,
}: {
  label: string;
  value: number;
  set: (value: number) => void;
  max: number;
  min?: number;
  step?: number;
}) {
  const inputId = useId();
  return (
    <label htmlFor={inputId}>
      {label}
      <input
        id={inputId}
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isNaN(value) ? '' : value}
        onChange={event => {
          const input = event.currentTarget;
          if (input.validity.valid) {
            set(input.valueAsNumber);
          } else if (Number.isFinite(input.valueAsNumber)) {
            set(Math.min(max, Math.max(min, input.valueAsNumber)));
          }
        }}
        onBlur={() => {
          if (!Number.isFinite(value)) {
            set(min);
          } else {
            set(Math.min(max, Math.max(min, value)));
          }
        }}
      />
    </label>
  );
});
