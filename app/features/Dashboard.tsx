import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CloudFog,
  Droplets,
  ExternalLink,
  Flame,
  Gauge,
  RotateCcw,
  Sparkles,
  Thermometer,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  aqiCategory,
  calculateIndiaNaqi,
  isWinterInversionRisk,
  sourceLabel,
  timeLabel,
  whoGuidelines,
  type Environment,
} from '../../lib/domain';

export default function Dashboard({
  environment,
  loading,
  reload,
  ask,
}: {
  environment: Environment;
  loading: boolean;
  reload?: () => void;
  ask: () => void;
}) {
  const { air, weather, series, timezone } = environment;
  const index = air.values.us_aqi;
  const category = aqiCategory(index);
  const indiaNaqi = environment.mode === 'demo'
    ? calculateIndiaNaqi(air.values.pm2_5, air.values.pm10)
    : null;
  const [forecast, setForecast] = useState(false);
  const divider = environment.referenceTime;
  const chartPoints = series.filter(point =>
    forecast ? point.time >= divider : point.time <= divider
  );
  const chartReadings = chartPoints.flatMap(point => point.aqi === null ? [] : [point.aqi]);
  const inversion = isWinterInversionRisk(environment);

  const pollutants = [
    { label: 'Fine particles (PM₂.₅)', value: air.values.pm2_5, icon: CloudFog, unit: 'µg/m³', guideline: whoGuidelines.pm2_5 },
    { label: 'Coarse particles (PM₁₀)', value: air.values.pm10, icon: CloudFog, unit: 'µg/m³', guideline: whoGuidelines.pm10 },
    { label: 'Nitrogen dioxide (NO₂)', value: air.values.nitrogen_dioxide, icon: Activity, unit: 'µg/m³', guideline: whoGuidelines.nitrogen_dioxide },
    { label: 'Ozone (O₃)', value: air.values.ozone, icon: Activity, unit: 'µg/m³', guideline: whoGuidelines.ozone },
    { label: 'Carbon monoxide (CO)', value: air.values.carbon_monoxide, icon: Flame, unit: 'µg/m³', guideline: whoGuidelines.carbon_monoxide },
  ];
  const weatherReadings = [
    { label: 'Temperature', value: weather.values.temperature_2m, icon: Thermometer, unit: '°C' },
    { label: 'Relative humidity', value: weather.values.relative_humidity_2m, icon: Droplets, unit: '%' },
    { label: 'Wind speed', value: weather.values.wind_speed_10m, icon: Wind, unit: 'km/h' },
  ];

  return (
    <>
      {inversion && (
        <div className="banner warning">
          <AlertTriangle size={18} aria-hidden="true" />
          <p><b>Possible winter inversion.</b> Cool temperatures and light winds can let pollution build up near the ground.</p>
        </div>
      )}

      <div className="dashboard-grid">
        <section className="card aqi-card" aria-busy={loading}>
          <div className="row aqi-heading">
            <h2><Gauge size={19} aria-hidden="true" /> Outdoor air quality</h2>
            {reload && (
              <button className="btn secondary compact" disabled={loading} onClick={reload} aria-label="Refresh environmental readings">
                <RotateCcw size={14} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
                {loading ? 'Fetching…' : 'Refresh'}
              </button>
            )}
          </div>
          <p className="meta">{sourceLabel(environment)}</p>

          <div className="aqi-reading" style={{ '--fill': `${Math.min(Math.max(index ?? 0, 0) / 500, 1) * 50}%`, '--level': category.color } as React.CSSProperties}>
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
                {air.time === null ? 'Timestamp unavailable' : 'Valid ' + timeLabel(air.time, timezone, true)}
              </span>
            </div>
          </div>

          {indiaNaqi && indiaNaqi.index !== null ? (
            <div className="aqi-secondary">
              <span>Sample Indian PM sub-index <small>Illustrative particulate comparison</small></span>
              <b>{indiaNaqi.index} · {indiaNaqi.category}</b>
            </div>
          ) : (
            <p className="aqi-secondary">Indian NAQI unavailable. The feed lacks the required pollutant averages.</p>
          )}
        </section>

        <section className="card chart-card" aria-busy={loading}>
          <div className="row chart-header">
            <div>
              <h2>Air quality trend</h2>
              <p className="meta">{forecast ? 'Next 24 hours' : 'Previous 24 hours'} · US AQI</p>
            </div>
            <div className="segment" role="group" aria-label="Chart time range">
              <button aria-pressed={!forecast} onClick={() => setForecast(false)}>History</button>
              <button aria-pressed={forecast} onClick={() => setForecast(true)}>Forecast</button>
            </div>
          </div>

          {chartReadings.length > 0 ? (
            <>
              <div className="chart" aria-hidden="true">
                <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 500, height: 245 }}>
                  <AreaChart data={chartPoints} accessibilityLayer={false} margin={{ top: 14, right: 14, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="aqi-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--chart-ink)" stopOpacity={0.27} />
                        <stop offset="100%" stopColor="var(--chart-ink)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 4" />
                    <XAxis dataKey="time" minTickGap={30} tickFormatter={val => timeLabel(val, timezone)} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      labelFormatter={val => timeLabel(Number(val), timezone, true)}
                      contentStyle={{ color: 'var(--text)', background: 'var(--card)', borderColor: 'var(--line)', borderRadius: 10 }}
                    />
                    <Area type="monotone" dataKey="aqi" name="US AQI" stroke="var(--chart-ink)" strokeWidth={2.75} fill="url(#aqi-fill)" isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-range">
                <span>Low <b>{Math.min(...chartReadings)}</b></span>
                <span>High <b>{Math.max(...chartReadings)}</b></span>
              </div>
              <details className="chart-table">
                <summary>View hourly values</summary>
                <div className="table-scroll" tabIndex={0} role="region" aria-label="Hourly air quality values table">
                  <table>
                    <thead><tr><th scope="col">Local time</th><th scope="col">US AQI</th><th scope="col">Category</th></tr></thead>
                    <tbody>
                      {chartPoints.map(point => (
                        <tr key={point.time}>
                          <td>{timeLabel(point.time, timezone, true)}</td>
                          <td>{point.aqi ?? 'Unavailable'}</td>
                          <td>{aqiCategory(point.aqi).name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          ) : (
            <div className={loading ? 'empty skeleton' : 'empty'}>
              <div><Activity size={25} aria-hidden="true" /><p>{loading ? 'Loading hourly air quality…' : 'Hourly AQI values are currently unavailable.'}</p></div>
            </div>
          )}
        </section>
      </div>

      <section className="guidance card">
        <span className="feature-icon"><Sparkles size={22} aria-hidden="true" /></span>
        <div>
          <h2>Plan around today’s air</h2>
          <p>{category.healthAdvice}{' '}
            <a href="https://www.airnow.gov/aqi/aqi-basics/" target="_blank" rel="noopener noreferrer">US AQI guidance <ExternalLink size={13} aria-hidden="true" /></a>
          </p>
        </div>
        <button className="btn primary" onClick={ask}>Ask the assistant</button>
      </section>

      <section aria-labelledby="pollutants-heading">
        <div className="section-heading">
          <h2 id="pollutants-heading">Pollutants</h2>
          <p className="meta">{environment.mode === 'demo' ? 'Simulated concentrations' : 'Modeled concentrations'}</p>
        </div>
        <div className="metric-grid pollutant-grid">
          {pollutants.map(metric => <MetricCard key={metric.label} {...metric} />)}
        </div>
        <p className="meta metric-note">WHO guideline values use pollutant-specific averaging periods. A current concentration alone cannot establish whether those limits are met.</p>
      </section>

      <section aria-labelledby="weather-heading">
        <div className="section-heading">
          <h2 id="weather-heading">Weather</h2>
          <p className="meta">{weather.time === null ? 'Timestamp unavailable' : 'Valid ' + timeLabel(weather.time, timezone, true)}</p>
        </div>
        <div className="metric-grid weather-grid">
          {weatherReadings.map(metric => <MetricCard key={metric.label} {...metric} />)}
        </div>
      </section>
    </>
  );
}

function MetricCard({ label, value, icon: Icon, unit, guideline }: {
  label: string;
  value: number | null;
  icon: LucideIcon;
  unit: string;
  guideline?: (typeof whoGuidelines)[string];
}) {
  return (
    <article className="card metric">
      <span className="feature-icon"><Icon size={18} aria-hidden="true" /></span>
      <h3>{label}</h3>
      <p className="metric-reading"><strong>{value === null ? '—' : Number(value.toFixed(1))}</strong><small>{value === null ? 'Unavailable' : unit}</small></p>
      {guideline && <small className="metric-reference">WHO reference {guideline.limit} {guideline.unit}<br />{guideline.period}</small>}
    </article>
  );
}
