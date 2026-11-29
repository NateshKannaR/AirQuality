import type { CSSProperties } from 'react';
import { Gauge, RotateCcw } from 'lucide-react';
import {
  sourceLabel,
  timeLabel,
  type AqiCategoryResult,
  type Environment,
  type IndiaNaqiResult,
} from '../../../lib/domain';

/**
 * Primary outdoor AQI gauge card displaying US EPA AQI, optional CPCB NAQI sub-index, and freshness timestamp.
 */
export function AqiGaugeCard({
  environment,
  category,
  indiaNaqi,
  loading,
  reload,
}: {
  environment: Environment;
  category: AqiCategoryResult;
  indiaNaqi: IndiaNaqiResult | null;
  loading: boolean;
  reload?: () => void;
}) {
  const index = environment.air.values.us_aqi;
  const readingStyle = {
    '--fill': `${Math.min(Math.max(index ?? 0, 0) / 500, 1) * 50}%`,
    '--level': category.color,
  } as CSSProperties;

  return (
    <section className="card aqi-card" aria-busy={loading}>
      <div className="row aqi-heading">
        <h2>
          <Gauge size={19} aria-hidden="true" /> Outdoor air quality
        </h2>
        {reload && (
          <button
            className="btn secondary compact"
            disabled={loading}
            onClick={reload}
            aria-label="Refresh environmental readings"
          >
            <RotateCcw size={14} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
            {loading ? 'Fetching…' : 'Refresh'}
          </button>
        )}
      </div>
      <p className="meta">{sourceLabel(environment)}</p>

      <div className="aqi-reading" style={readingStyle}>
        <div className="gauge">
          <div className="gauge-arc" aria-hidden="true" />
          <div className="gauge-center">
            <strong>{index ?? '—'}</strong>
            <span>US AQI</span>
          </div>
        </div>
        <div className="aqi-status">
          <span className="badge aqi-category">{category.name}</span>
          <p>{category.summary}</p>
          <span className="meta">
            {environment.air.time === null
              ? 'Timestamp unavailable'
              : 'Valid ' + timeLabel(environment.air.time, environment.timezone, true)}
          </span>
        </div>
      </div>

      {indiaNaqi && indiaNaqi.index !== null ? (
        <div className="aqi-secondary">
          <span>
            Sample Indian PM sub-index <small>Illustrative particulate comparison</small>
          </span>
          <b>
            {indiaNaqi.index} · {indiaNaqi.category}
          </b>
        </div>
      ) : (
        <p className="aqi-secondary">
          Indian NAQI unavailable. The feed lacks the required pollutant averages.
        </p>
      )}
    </section>
  );
}
