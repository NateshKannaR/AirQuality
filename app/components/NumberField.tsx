import { useId } from 'react';

export function NumberField({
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
          } else {
            set(Math.min(max, Math.max(min, input.valueAsNumber)));
          }
        }}
      />
    </label>
  );
}
