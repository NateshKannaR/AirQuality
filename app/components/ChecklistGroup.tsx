import { memo, useId } from 'react';

export type ChecklistItem = {
  id: string;
  label: string;
  detail?: string;
};

/**
 * Accessible memoized interactive checklist group supporting simple or detailed task items.
 */
export const ChecklistGroup = memo(function ChecklistGroup({
  items,
  checked,
  onToggle,
}: {
  items: readonly ChecklistItem[];
  checked: readonly string[];
  onToggle: (id: string, isChecked: boolean) => void;
}) {
  const groupId = useId();

  return (
    <div className="task-list">
      {items.map((item, index) => {
        const inputId = `${groupId}-item-${index}`;
        const isChecked = checked.includes(item.id);
        return (
          <label htmlFor={inputId} className="task" key={item.id}>
            <input
              id={inputId}
              type="checkbox"
              aria-label={item.label}
              checked={isChecked}
              onChange={event => onToggle(item.id, event.target.checked)}
            />
            {item.detail ? (
              <span>
                <b>{item.label}</b>
                <small>{item.detail}</small>
              </span>
            ) : (
              item.label
            )}
          </label>
        );
      })}
    </div>
  );
});
