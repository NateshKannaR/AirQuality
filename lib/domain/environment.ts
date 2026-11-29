export const airFields = [
  'us_aqi',
  'pm2_5',
  'pm10',
  'carbon_monoxide',
  'nitrogen_dioxide',
  'ozone',
] as const;

export const weatherFields = [
  'temperature_2m',
  'relative_humidity_2m',
  'wind_speed_10m',
  'weather_code',
] as const;

export type AirField = typeof airFields[number];
export type WeatherField = typeof weatherFields[number];

export type Point = { time: number; aqi: number | null };
export type Snapshot<K extends string> = { time: number | null; values: Record<K, number | null> };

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
    air: {
      time: null,
      values: {
        us_aqi: null,
        pm2_5: null,
        pm10: null,
        carbon_monoxide: null,
        nitrogen_dioxide: null,
        ozone: null,
      },
    },
    weather: {
      time: null,
      values: {
        temperature_2m: null,
        relative_humidity_2m: null,
        wind_speed_10m: null,
        weather_code: null,
      },
    },
    series: [],
    timezone: 'UTC',
    referenceTime: 0,
  };
}

export function demoEnvironment(now = Date.now()): Environment {
  const time = Math.floor(now / 3600000) * 3600000;
  const pattern = [182, 178, 174, 159, 154, 148, 153, 165, 171, 180, 192, 185];
  return {
    mode: 'demo',
    timezone: 'Asia/Kolkata',
    referenceTime: time,
    air: {
      time,
      values: {
        us_aqi: 168,
        pm2_5: 78,
        pm10: 142,
        carbon_monoxide: 510,
        nitrogen_dioxide: 42,
        ozone: 36,
      },
    },
    weather: {
      time,
      values: {
        temperature_2m: 19,
        relative_humidity_2m: 62,
        wind_speed_10m: 8,
        weather_code: 3,
      },
    },
    series: Array.from({ length: 49 }, (_, index) => ({
      time: time + (index - 24) * 3600000,
      aqi: index === 24 ? 168 : pattern[index % pattern.length],
    })),
  };
}

export function timeLabel(time: number, timezone: string, date = false) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      ...(date && { day: 'numeric', month: 'short' }),
    }).format(time);
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      ...(date && { day: 'numeric', month: 'short' }),
    }).format(time);
  }
}

export function sourceLabel(environment: Environment) {
  return {
    model: 'Open-Meteo model estimates',
    demo: 'Simulated New Delhi demo data',
    unavailable: 'Environmental data unavailable',
  }[environment.mode];
}

export const WINTER_INVERSION_MAX_WIND_KMH = 7;
export const WINTER_INVERSION_MAX_TEMP_C = 20;

export function isWinterInversionRisk(environment: Environment): boolean {
  const wind = environment.weather.values.wind_speed_10m;
  const temp = environment.weather.values.temperature_2m;
  return wind !== null && wind <= WINTER_INVERSION_MAX_WIND_KMH && temp !== null && temp <= WINTER_INVERSION_MAX_TEMP_C;
}
