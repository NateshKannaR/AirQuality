import { z } from 'zod';

export const locationSchema = z.object({
  name: z.string().trim().min(1).max(120),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});

export const transportOptions = ['Public transport', 'Walk', 'Cycle', 'Carpool', 'Electric car', 'Solo car', 'Remote work'] as const;
export const profileSchema = z.object({
  location: locationSchema,
  size: z.number().int().min(1).max(30),
  children: z.boolean(),
  elderly: z.boolean(),
  pets: z.boolean(),
  work: z.iso.time({ precision: -1 }),
  school: z.iso.time({ precision: -1 }),
  transport: z.enum(transportOptions),
  home: z.enum(['Apartment', 'House', 'Shared home']),
  ventilation: z.enum(['Openable windows', 'Mechanical ventilation', 'Limited ventilation']),
  purifier: z.boolean(),
  budget: z.enum(['No-cost first', 'Low cost', 'Flexible']),
  lifestyle: z.string().trim().max(300),
});

export const defaultProfile: Profile = {
  location: { name: 'New Delhi, India', lat: 28.6139, lon: 77.209 },
  size: 4, children: true, elderly: true, pets: false, work: '09:00', school: '08:00',
  transport: 'Public transport', home: 'Apartment', ventilation: 'Openable windows',
  purifier: false, budget: 'No-cost first', lifestyle: 'Evening walks and home cooking',
};

export type Location = z.infer<typeof locationSchema>;
export type Profile = z.infer<typeof profileSchema>;
export const airFields = ['us_aqi', 'pm2_5', 'pm10', 'carbon_monoxide', 'nitrogen_dioxide', 'ozone'] as const;
export const weatherFields = ['temperature_2m', 'relative_humidity_2m', 'wind_speed_10m', 'weather_code'] as const;
type AirField = typeof airFields[number];
type WeatherField = typeof weatherFields[number];
export type Point = { time: number; aqi: number | null };
type Snapshot<K extends string> = { time: number | null; values: Record<K, number | null> };
export type Environment = {
  mode: 'model' | 'demo' | 'unavailable';
  air: Snapshot<AirField>;
  weather: Snapshot<WeatherField>;
  series: Point[];
  timezone: string;
  referenceTime: number;
};

export function emptyEnvironment(): Environment {
  return {
    mode: 'unavailable',
    air: { time: null, values: { us_aqi: null, pm2_5: null, pm10: null, carbon_monoxide: null, nitrogen_dioxide: null, ozone: null } },
    weather: { time: null, values: { temperature_2m: null, relative_humidity_2m: null, wind_speed_10m: null, weather_code: null } },
    series: [],
    timezone: 'UTC', referenceTime: 0,
  };
}

export function demoEnvironment(now = Date.now()): Environment {
  const time = Math.floor(now / 3600000) * 3600000;
  const pattern = [182, 178, 174, 159, 154, 148, 153, 165, 171, 180, 192, 185];
  return {
    mode: 'demo', timezone: 'Asia/Kolkata', referenceTime: time,
    air: { time, values: { us_aqi: 168, pm2_5: 78, pm10: 142, carbon_monoxide: 510, nitrogen_dioxide: 42, ozone: 36 } },
    weather: { time, values: { temperature_2m: 19, relative_humidity_2m: 62, wind_speed_10m: 8, weather_code: 3 } },
    series: Array.from({ length: 49 }, (_, index) => ({
      time: time + (index - 24) * 3600000,
      aqi: index === 24 ? 168 : pattern[index % pattern.length],
    })),
  };
}

export function aqiCategory(value: number | null) {
  if (value === null || !Number.isFinite(value) || value < 0) return { name: 'Unavailable', color: '#64748b' };
  if (value <= 50) return { name: 'Good', color: '#158456' };
  if (value <= 100) return { name: 'Moderate', color: '#a86b00' };
  if (value <= 150) return { name: 'Unhealthy for sensitive groups', color: '#b85c13' };
  if (value <= 200) return { name: 'Unhealthy', color: '#b83e36' };
  if (value <= 300) return { name: 'Very unhealthy', color: '#934480' };
  return { name: 'Hazardous', color: '#852341' };
}

export function timeLabel(time: number, timezone: string, date = false) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: timezone, hour: 'numeric', minute: '2-digit',
    ...(date && { day: 'numeric', month: 'short' }),
  }).format(time);
}

export function sourceLabel(environment: Environment) {
  return { model: 'Open-Meteo model estimates', demo: 'Simulated New Delhi demo data', unavailable: 'Environmental data unavailable' }[environment.mode];
}
