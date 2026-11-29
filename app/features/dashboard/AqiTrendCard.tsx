import { Activity } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { aqiCategory, timeLabel, type Point } from '../../../lib/domain';

/**
 * Interactive 24-hour historical and forecast US AQI chart with paired accessible hourly table and summary.
 */
export function AqiTrendCard({
  chartPoints,
  chartReadings,
  timezone,
  forecast,
  loading,
  onToggleForecast,
}: {
  chartPoints: readonly Point[];
  chartReadings: readonly number[];
  timezone: string;
  forecast: boolean;
  loading: boolean;
  onToggleForecast: (next: boolean) => void;
}) {
  const minAqi = chartReadings.length > 0 ? Math.min(...chartReadings) : null;
  const maxAqi = chartReadings.length > 0 ? Math.max(...chartReadings) : null;

  return (
    <section className="card chart-card" aria-busy={loading}>
      <div className="row chart-header">
        <div>
          <h2>Air quality trend</h2>
          <p className="meta">{forecast ? 'Next 24 hours' : 'Previous 24 hours'} · US AQI</p>
        </div>
        <div className="segment" role="group" aria-label="Chart time range">
          <button aria-pressed={!forecast} onClick={() => onToggleForecast(false)}>
            History
          </button>
          <button aria-pressed={forecast} onClick={() => onToggleForecast(true)}>
            Forecast
          </button>
        </div>
      </div>

      {chartReadings.length > 0 && minAqi !== null && maxAqi !== null ? (
        <>
          <p className="sr-only">
            {forecast ? 'Next 24 hours forecast' : 'Previous 24 hours'} US AQI ranges from {minAqi} to {maxAqi}.
          </p>
          <div className="chart" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 500, height: 245 }}>
              <AreaChart
                data={[...chartPoints]}
                accessibilityLayer={false}
                margin={{ top: 14, right: 14, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="aqi-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-ink)" stopOpacity={0.27} />
                    <stop offset="100%" stopColor="var(--chart-ink)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 4" />
                <XAxis
                  dataKey="time"
                  minTickGap={30}
                  tickFormatter={val => timeLabel(val, timezone)}
                  tick={{ fill: 'var(--muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: 'var(--muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  labelFormatter={val => timeLabel(Number(val), timezone, true)}
                  contentStyle={{
                    color: 'var(--text)',
                    background: 'var(--card)',
                    borderColor: 'var(--line)',
                    borderRadius: 10,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="aqi"
                  name="US AQI"
                  stroke="var(--chart-ink)"
                  strokeWidth={2.75}
                  fill="url(#aqi-fill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-range">
            <span>
              Low <b>{minAqi}</b>
            </span>
            <span>
              High <b>{maxAqi}</b>
            </span>
          </div>
          <details className="chart-table">
            <summary>View hourly values</summary>
            <div className="table-scroll" tabIndex={0} role="region" aria-label="Hourly air quality values table">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Local time</th>
                    <th scope="col">US AQI</th>
                    <th scope="col">Category</th>
                  </tr>
                </thead>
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
          <div>
            <Activity size={25} aria-hidden="true" />
            <p>{loading ? 'Loading hourly air quality…' : 'Hourly AQI values are currently unavailable.'}</p>
          </div>
        </div>
      )}
    </section>
  );
}
