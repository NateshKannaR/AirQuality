import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CloudFog,
  Droplets,
  ExternalLink,
  Flame,
  Sparkles,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  aqiCategory,
  calculateIndiaNaqi,
  isWinterInversionRisk,
  timeLabel,
  whoGuidelines,
  type Environment,
} from '../../lib/domain';
import { AqiGaugeCard } from './dashboard/AqiGaugeCard';
import { AqiTrendCard } from './dashboard/AqiTrendCard';
import { MetricCard } from './dashboard/MetricCard';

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
  const { air, weather, series, timezone, referenceTime } = environment;
  const [forecast, setForecast] = useState(false);

  const category = useMemo(() => aqiCategory(air.values.us_aqi), [air.values.us_aqi]);
  const indiaNaqi = useMemo(
    () => (environment.mode === 'demo' ? calculateIndiaNaqi(air.values.pm2_5, air.values.pm10) : null),
    [environment.mode, air.values.pm2_5, air.values.pm10]
  );

  const chartPoints = useMemo(
    () => series.filter(point => (forecast ? point.time >= referenceTime : point.time <= referenceTime)),
    [series, forecast, referenceTime]
  );
  const chartReadings = useMemo(
    () => chartPoints.flatMap(point => (point.aqi === null ? [] : [point.aqi])),
    [chartPoints]
  );
  const inversion = useMemo(() => isWinterInversionRisk(environment), [environment]);

  const pollutants = useMemo(
    () => [
      { label: 'Fine particles (PM₂.₅)', value: air.values.pm2_5, icon: CloudFog, unit: 'µg/m³', guideline: whoGuidelines.pm2_5 },
      { label: 'Coarse particles (PM₁₀)', value: air.values.pm10, icon: CloudFog, unit: 'µg/m³', guideline: whoGuidelines.pm10 },
      { label: 'Nitrogen dioxide (NO₂)', value: air.values.nitrogen_dioxide, icon: Activity, unit: 'µg/m³', guideline: whoGuidelines.nitrogen_dioxide },
      { label: 'Ozone (O₃)', value: air.values.ozone, icon: Activity, unit: 'µg/m³', guideline: whoGuidelines.ozone },
      { label: 'Carbon monoxide (CO)', value: air.values.carbon_monoxide, icon: Flame, unit: 'µg/m³', guideline: whoGuidelines.carbon_monoxide },
    ],
    [air.values]
  );

  const weatherReadings = useMemo(
    () => [
      { label: 'Temperature', value: weather.values.temperature_2m, icon: Thermometer, unit: '°C' },
      { label: 'Relative humidity', value: weather.values.relative_humidity_2m, icon: Droplets, unit: '%' },
      { label: 'Wind speed', value: weather.values.wind_speed_10m, icon: Wind, unit: 'km/h' },
    ],
    [weather.values]
  );

  return (
    <>
      {inversion && (
        <div className="banner warning">
          <AlertTriangle size={18} aria-hidden="true" />
          <p>
            <b>Possible winter inversion.</b> Cool temperatures and light winds can let pollution build up near the ground.
          </p>
        </div>
      )}

      <div className="dashboard-grid">
        <AqiGaugeCard
          environment={environment}
          category={category}
          indiaNaqi={indiaNaqi}
          loading={loading}
          reload={reload}
        />
        <AqiTrendCard
          chartPoints={chartPoints}
          chartReadings={chartReadings}
          timezone={timezone}
          forecast={forecast}
          loading={loading}
          onToggleForecast={setForecast}
        />
      </div>

      <section className="guidance card">
        <span className="feature-icon">
          <Sparkles size={22} aria-hidden="true" />
        </span>
        <div>
          <h2>Plan around today’s air</h2>
          <p>
            {category.healthAdvice}{' '}
            <a href="https://www.airnow.gov/aqi/aqi-basics/" target="_blank" rel="noopener noreferrer">
              US AQI guidance <ExternalLink size={13} aria-hidden="true" />
            </a>
          </p>
        </div>
        <button className="btn primary" onClick={ask}>
          Ask the assistant
        </button>
      </section>

      <section aria-labelledby="pollutants-heading">
        <div className="section-heading">
          <h2 id="pollutants-heading">Pollutants</h2>
          <p className="meta">{environment.mode === 'demo' ? 'Simulated concentrations' : 'Modeled concentrations'}</p>
        </div>
        <div className="metric-grid pollutant-grid">
          {pollutants.map(metric => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </div>
        <p className="meta metric-note">
          WHO guideline values use pollutant-specific averaging periods. A current concentration alone cannot establish whether those limits are met.
        </p>
      </section>

      <section aria-labelledby="weather-heading">
        <div className="section-heading">
          <h2 id="weather-heading">Weather</h2>
          <p className="meta">
            {weather.time === null ? 'Timestamp unavailable' : 'Valid ' + timeLabel(weather.time, timezone, true)}
          </p>
        </div>
        <div className="metric-grid weather-grid">
          {weatherReadings.map(metric => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </div>
      </section>
    </>
  );
}
