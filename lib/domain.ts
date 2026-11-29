import { z } from 'zod';

export const locationSchema = z.object({
  name: z.string().trim().min(1).max(120),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  admin1: z.string().optional(),
  country: z.string().optional(),
});

export const transportOptions = [
  'Public transport',
  'Walk',
  'Cycle',
  'Carpool',
  'Electric car',
  'Solo car',
  'Remote work',
] as const;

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
  outdoorWindow: z.enum(['Early morning (6-9 AM)', 'Midday (11 AM-3 PM)', 'Late afternoon (4-7 PM)', 'Flexible']).default('Flexible'),
  commuteDistanceKm: z.number().min(0.5).max(300).default(8),
});

export type Location = z.infer<typeof locationSchema>;
export type Profile = z.infer<typeof profileSchema>;

export const defaultProfile: Profile = {
  location: { name: 'New Delhi, India', lat: 28.6139, lon: 77.209, country: 'India', admin1: 'Delhi' },
  size: 4,
  children: true,
  elderly: true,
  pets: false,
  work: '09:00',
  school: '08:00',
  transport: 'Public transport',
  home: 'Apartment',
  ventilation: 'Openable windows',
  purifier: false,
  budget: 'No-cost first',
  lifestyle: 'Evening family walks, home cooking with spices, school bus commute',
  outdoorWindow: 'Late afternoon (4-7 PM)',
  commuteDistanceKm: 8,
};

export const sampleProfiles: Record<string, { label: string; profile: Profile }> = {
  delhi: {
    label: 'Delhi Multi-Gen Family (Winter Smog Scenario)',
    profile: defaultProfile,
  },
  mumbai: {
    label: 'Coastal Urban Commuter (Couple with Pet)',
    profile: {
      location: { name: 'Mumbai, India', lat: 19.076, lon: 72.8777, country: 'India', admin1: 'Maharashtra' },
      size: 2,
      children: false,
      elderly: false,
      pets: true,
      work: '09:30',
      school: '08:30',
      transport: 'Electric car',
      home: 'Apartment',
      ventilation: 'Mechanical ventilation',
      purifier: true,
      budget: 'Flexible',
      lifestyle: 'Dog walking twice daily, indoor gym training',
      outdoorWindow: 'Early morning (6-9 AM)',
      commuteDistanceKm: 14,
    },
  },
  lahore: {
    label: 'Lahore Household with Toddler (Severe Smog)',
    profile: {
      location: { name: 'Lahore, Pakistan', lat: 31.5497, lon: 74.3436, country: 'Pakistan', admin1: 'Punjab' },
      size: 5,
      children: true,
      elderly: true,
      pets: false,
      work: '08:45',
      school: '07:45',
      transport: 'Carpool',
      home: 'House',
      ventilation: 'Openable windows',
      purifier: false,
      budget: 'Low cost',
      lifestyle: 'Early morning school run, wood-fired seasonal cooking',
      outdoorWindow: 'Midday (11 AM-3 PM)',
      commuteDistanceKm: 10,
    },
  },
};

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

// WHO 2021 Global Air Quality Guidelines (24-hour mean benchmark)
export const whoGuidelines: Record<string, { limit: number; unit: string; period: string }> = {
  pm2_5: { limit: 15, unit: 'µg/m³', period: '24-hour mean' },
  pm10: { limit: 45, unit: 'µg/m³', period: '24-hour mean' },
  nitrogen_dioxide: { limit: 25, unit: 'µg/m³', period: '24-hour mean' },
  ozone: { limit: 100, unit: 'µg/m³', period: '8-hour mean' },
  carbon_monoxide: { limit: 4000, unit: 'µg/m³', period: '24-hour mean' },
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

export function aqiCategory(value: number | null) {
  if (value === null || !Number.isFinite(value) || value < 0) {
    return {
      name: 'Unavailable',
      color: '#64748b',
      severity: 'Unknown',
      summary: 'Air quality data is currently unavailable.',
      healthAdvice: 'Check official local monitoring stations before planning outdoor exposure.',
    };
  }
  if (value <= 50) {
    return {
      name: 'Good',
      color: '#158456',
      severity: 'Low',
      summary: 'Air quality is satisfactory and poses little or no health risk.',
      healthAdvice: 'Ideal for all outdoor activities and natural room ventilation.',
    };
  }
  if (value <= 100) {
    return {
      name: 'Moderate',
      color: '#a86b00',
      severity: 'Moderate',
      summary: 'Air quality is acceptable. Some sensitive people may experience minor irritation.',
      healthAdvice: 'Unusually sensitive individuals should consider reducing prolonged heavy outdoor exertion.',
    };
  }
  if (value <= 150) {
    return {
      name: 'Unhealthy for sensitive groups',
      color: '#b85c13',
      severity: 'High for Sensitive Groups',
      summary: 'Children, older adults, and individuals with respiratory issues may experience symptoms.',
      healthAdvice: 'Sensitive household members should reduce outdoor exertion and plan indoor breaks.',
    };
  }
  if (value <= 200) {
    return {
      name: 'Unhealthy',
      color: '#b83e36',
      severity: 'Unhealthy',
      summary: 'Everyone may begin to experience health effects; sensitive groups may experience more serious effects.',
      healthAdvice: 'Avoid prolonged outdoor exertion. Keep windows closed during peak hours and run filtration.',
    };
  }
  if (value <= 300) {
    return {
      name: 'Very unhealthy',
      color: '#934480',
      severity: 'Very Unhealthy',
      summary: 'Health alert: the risk of health effects is increased for everyone in the household.',
      healthAdvice: 'Move all strenuous activities indoors. Wear well-fitting N95/FFP2 masks if commuting outdoors.',
    };
  }
  return {
    name: 'Hazardous',
    color: '#852341',
    severity: 'Hazardous',
    summary: 'Health warnings of emergency conditions: everyone is more likely to be affected.',
    healthAdvice: 'Remain indoors with clean air filtration. Avoid all physical outdoor exertion.',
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

export function householdSensitivity(profile: Profile): { level: 'High' | 'Moderate' | 'Standard'; tags: string[] } {
  const tags: string[] = [];
  if (profile.children) tags.push('Children');
  if (profile.elderly) tags.push('Older adults');
  if (profile.pets) tags.push('Pets');

  if (profile.children && profile.elderly) {
    return { level: 'High', tags };
  }
  if (profile.children || profile.elderly || profile.pets) {
    return { level: 'Moderate', tags };
  }
  return { level: 'Standard', tags: ['General population'] };
}

export function isWinterInversionRisk(environment: Environment): boolean {
  const wind = environment.weather.values.wind_speed_10m;
  const temp = environment.weather.values.temperature_2m;
  return wind !== null && wind <= 7 && temp !== null && temp <= 20;
}
