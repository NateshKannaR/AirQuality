import { memo } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { whoGuidelines } from '../../../lib/domain';

/**
 * Memoized environmental pollutant or meteorology telemetry card.
 */
export const MetricCard = memo(function MetricCard({
  label,
  value,
  icon: Icon,
  unit,
  guideline,
}: {
  label: string;
  value: number | null;
  icon: LucideIcon;
  unit: string;
  guideline?: (typeof whoGuidelines)[string];
}) {
  return (
    <article className="card metric">
      <span className="feature-icon">
        <Icon size={18} aria-hidden="true" />
      </span>
      <h3>{label}</h3>
      <p className="metric-reading">
        <strong>{value === null ? '—' : Number(value.toFixed(1))}</strong>
        <small>{value === null ? 'Unavailable' : unit}</small>
      </p>
      {guideline && (
        <small className="metric-reference">
          WHO reference {guideline.limit} {guideline.unit}
          <br />
          {guideline.period}
        </small>
      )}
    </article>
  );
});
