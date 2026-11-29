import { z } from 'zod';
import { airFields, emptyEnvironment, weatherFields, type Environment, type Location } from './domain';

const upstreamSchema = z.object({
  timezone: z.string(),
  current: z.record(z.string(), z.number().nullable()).optional(),
  hourly: z.object({
    time: z.array(z.number()),
    us_aqi: z.array(z.number().nullable()),
  }).optional(),
});

async function load(base: string, params: Record<string, string>) {
  const url = base + '?' + new URLSearchParams(params).toString();
  const response = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(7500),
    next: { revalidate: 300 },
  });
  if (!response.ok) {
    throw new Error(`Environmental provider returned status ${response.status}`);
  }
  return upstreamSchema.parse(await response.json());
}

/**
 * Retrieves atmospheric air quality and weather telemetry for a geographic location from Open-Meteo and Copernicus CAMS feeds.
 * Resiliently handles partial failures without inventing synthetic data.
 * @param location Geographic coordinates and name
 * @param now Reference timestamp in milliseconds
 * @returns Environment telemetry snapshot with mode, air pollutants, meteorology, and hourly trajectory
 */
export async function getEnvironment(location: Location, now = Date.now()): Promise<Environment> {
  const common = {
    latitude: String(location.lat),
    longitude: String(location.lon),
    timezone: 'auto',
    timeformat: 'unixtime',
  };

  const [air, weather] = await Promise.allSettled([
    load('https://air-quality-api.open-meteo.com/v1/air-quality', {
      ...common,
      current: airFields.join(','),
      hourly: 'us_aqi',
      past_days: '2',
      forecast_days: '3',
    }),
    load('https://api.open-meteo.com/v1/forecast', {
      ...common,
      current: weatherFields.join(','),
    }),
  ]);

  const result = emptyEnvironment();
  result.referenceTime = now;

  if (air.status === 'fulfilled') {
    const { current, hourly, timezone } = air.value;
    result.timezone = timezone;
    result.air.time =
      current?.time === null || current?.time === undefined ? null : current.time * 1000;
    for (const field of airFields) {
      result.air.values[field] = current?.[field] ?? null;
    }
    result.series = hourly?.time.flatMap((seconds, index) => {
      const time = seconds * 1000;
      return Math.abs(time - now) <= 24 * 3600000
        ? [{ time, aqi: hourly.us_aqi[index] ?? null }]
        : [];
    }) ?? [];
  }

  if (weather.status === 'fulfilled') {
    if (air.status !== 'fulfilled') {
      result.timezone = weather.value.timezone;
    }
    const current = weather.value.current;
    result.weather.time =
      current?.time === null || current?.time === undefined ? null : current.time * 1000;
    for (const field of weatherFields) {
      result.weather.values[field] = current?.[field] ?? null;
    }
  }

  const hasAir = Object.values(result.air.values).some(v => v !== null);
  const hasWeather = Object.values(result.weather.values).some(v => v !== null);
  const hasSeries = result.series.some(point => point.aqi !== null);

  if (hasAir || hasWeather || hasSeries) {
    result.mode = 'model';
  }

  return result;
}
