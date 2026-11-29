import { useId } from 'react';

export type SelectOption<T extends string = string> = {
  value: T;
  label: string;
};

/**
 * Accessible select dropdown bound to a label via React useId.
 * Supports string arrays or explicit value/label option pairs.
 */
export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  ariaLabel,
}: {
  label: string;
  value: T;
  options: readonly (T | SelectOption<T>)[];
  onChange: (value: T) => void;
  ariaLabel?: string;
}) {
  const selectId = useId();

  return (
    <label htmlFor={selectId}>
      {label}
      <select
        id={selectId}
        aria-label={ariaLabel ?? label}
        value={value}
        onChange={event => onChange(event.target.value as T)}
      >
        {options.map(option => {
          const item = typeof option === 'string' ? { value: option, label: option } : option;
          return (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          );
        })}
      </select>
    </label>
  );
}
