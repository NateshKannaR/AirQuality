import { isWinterInversionRisk, timeLabel, type Environment } from './domain';

export type Alert = {
  title: string;
  label: string;
  description: string;
  tone?: 'danger' | 'warning' | 'success';
};

/**
 * Derives threshold-based air quality, 24-hour forecast, stagnation, and storm indicators.
 * Reports missing inputs explicitly as 'Unavailable' without fabricating placeholder values.
 * @param environment Environmental telemetry and forecast data
 * @param threshold User-configured US AQI alert threshold (0–500)
 * @returns Array of structured alert status items
 */
export function airQualityAlerts(environment: Environment, threshold: number): Alert[] {
  const aqi = environment.air.values.us_aqi;
  const current: Alert = {
    title: 'Current pollution',
    label: 'Unavailable',
    description: 'Current AQI is unavailable.',
  };
  if (aqi !== null) {
    const breached = aqi >= threshold;
    current.label = breached ? 'Threshold reached' : 'Below threshold';
    current.tone = breached ? 'danger' : 'success';
    current.description = breached
      ? `US AQI ${aqi} reached your threshold. Consider reducing strenuous outdoor activity.`
      : `US AQI ${aqi} is below your threshold.`;
  }

  const hours = environment.series.filter(
    point => point.time > environment.referenceTime && point.aqi !== null
  );
  const forecast: Alert = {
    title: 'Next 24 hours',
    label: 'Unavailable',
    description: 'Hourly forecast data is currently unavailable.',
  };
  if (hours.length) {
    const breach = hours.find(point => point.aqi !== null && point.aqi >= threshold);
    forecast.label = breach ? 'Threshold forecast' : 'Below threshold';
    forecast.tone = breach ? 'warning' : 'success';
    forecast.description = breach
      ? `US AQI ${breach.aqi} is forecast at ${timeLabel(breach.time, environment.timezone, true)}. Check conditions before outdoor activity.`
      : 'Available forecast values are below your threshold.';
  }

  const weather = environment.weather.values;
  const inversion: Alert = {
    title: 'Winter stagnation risk',
    label: 'Unavailable',
    description: 'Temperature and wind speed are needed to assess stagnation risk.',
  };
  if (weather.temperature_2m !== null && weather.wind_speed_10m !== null) {
    const risk = isWinterInversionRisk(environment);
    inversion.label = risk ? 'Possible stagnation' : 'Low indicator';
    inversion.tone = risk ? 'warning' : 'success';
    inversion.description = risk
      ? 'Cool temperatures and light winds can allow pollutants to accumulate.'
      : 'The current temperature and wind speed do not meet the stagnation indicator.';
  }

  const storm: Alert = {
    title: 'Thunderstorm indicator',
    label: 'Unavailable',
    description: 'Current weather data is unavailable.',
  };
  if (weather.weather_code !== null) {
    const thunder = weather.weather_code >= 95;
    storm.label = thunder ? 'Thunderstorm indicated' : 'No thunderstorm indicated';
    storm.tone = thunder ? 'danger' : 'success';
    storm.description = thunder
      ? 'Move outdoor activities indoors and check local advisories.'
      : 'Consult your local weather authority for official warnings.';
  }

  return [current, forecast, inversion, storm];
}
