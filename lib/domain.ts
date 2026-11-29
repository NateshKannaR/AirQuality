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

export const WINTER_INVERSION_MAX_WIND_KMH = 7;
export const WINTER_INVERSION_MAX_TEMP_C = 20;

export const CORSI_ROSENTHAL_CADR_CFM = 220;
export const CFM_TO_M3H_FACTOR = 1.699;
export const STANDARD_CEILING_HEIGHT_METERS = 2.8;
export const CORSI_ROSENTHAL_COST_INR = 3800;
export const CORSI_ROSENTHAL_COST_USD = 45;
export const COMMERCIAL_EQUIVALENT_PURIFIER_USD = 220;

export const DEFAULT_TRANSIT_SPEED_KMH = 25;
export const DEFAULT_TRANSIT_VENTILATION_LPM = 7.5;
export const ENCLOSED_CABIN_PENETRATION_FACTOR = 0.5;
export const WALK_SPEED_KMH = 4.5;
export const WALK_VENTILATION_LPM = 15;
export const CYCLE_SPEED_KMH = 15;
export const CYCLE_VENTILATION_LPM = 40;
export const REMOTE_WORK_VENTILATION_LPM = 6;

/**
 * Assesses whether current atmospheric conditions trigger thermal inversion and smog stagnation.
 * @param environment Current environmental telemetry snapshot
 * @returns boolean True if cool temperature and calm winds trap particulates at surface level
 */
export function isWinterInversionRisk(environment: Environment): boolean {
  const wind = environment.weather.values.wind_speed_10m;
  const temp = environment.weather.values.temperature_2m;
  return wind !== null && wind <= WINTER_INVERSION_MAX_WIND_KMH && temp !== null && temp <= WINTER_INVERSION_MAX_TEMP_C;
}

// ----------------------------------------------------------------------------
// MATHEMATICAL ACCURACY ENGINES (US EPA AQI & INDIAN CPCB NAQI)
// ----------------------------------------------------------------------------

function interpolateLinear(c: number, cLo: number, cHi: number, iLo: number, iHi: number): number {
  return Math.round(((iHi - iLo) / (cHi - cLo)) * (c - cLo) + iLo);
}

/**
 * Computes official US EPA AQI from PM2.5 and PM10 using revised 2024 breakpoints.
 * @param pm2_5 PM2.5 concentration in µg/m³
 * @param pm10 PM10 concentration in µg/m³
 * @returns Calculated US AQI integer (0-500) or null if data is missing
 */
export function calculateUsAqi(pm2_5: number | null, pm10: number | null = null): number | null {
  if ((pm2_5 === null || !Number.isFinite(pm2_5)) && (pm10 === null || !Number.isFinite(pm10))) {
    return null;
  }

  let pm25Aqi: number | null = null;
  if (pm2_5 !== null && Number.isFinite(pm2_5) && pm2_5 >= 0) {
    const c = Math.floor(pm2_5 * 10) / 10;
    if (c <= 9.0) pm25Aqi = interpolateLinear(c, 0.0, 9.0, 0, 50);
    else if (c <= 35.4) pm25Aqi = interpolateLinear(c, 9.1, 35.4, 51, 100);
    else if (c <= 55.4) pm25Aqi = interpolateLinear(c, 35.5, 55.4, 101, 150);
    else if (c <= 125.4) pm25Aqi = interpolateLinear(c, 55.5, 125.4, 151, 200);
    else if (c <= 225.4) pm25Aqi = interpolateLinear(c, 125.5, 225.4, 201, 300);
    else if (c <= 325.4) pm25Aqi = interpolateLinear(c, 225.5, 325.4, 301, 400);
    else pm25Aqi = interpolateLinear(Math.min(c, 500.4), 325.5, 500.4, 401, 500);
  }

  let pm10Aqi: number | null = null;
  if (pm10 !== null && Number.isFinite(pm10) && pm10 >= 0) {
    const c = Math.floor(pm10);
    if (c <= 54) pm10Aqi = interpolateLinear(c, 0, 54, 0, 50);
    else if (c <= 154) pm10Aqi = interpolateLinear(c, 55, 154, 51, 100);
    else if (c <= 254) pm10Aqi = interpolateLinear(c, 155, 254, 101, 150);
    else if (c <= 354) pm10Aqi = interpolateLinear(c, 255, 354, 151, 200);
    else if (c <= 424) pm10Aqi = interpolateLinear(c, 355, 424, 201, 300);
    else if (c <= 504) pm10Aqi = interpolateLinear(c, 425, 504, 301, 400);
    else pm10Aqi = interpolateLinear(Math.min(c, 604), 505, 604, 401, 500);
  }

  if (pm25Aqi !== null && pm10Aqi !== null) return Math.max(pm25Aqi, pm10Aqi);
  return pm25Aqi ?? pm10Aqi;
}

export type IndiaNaqiResult = {
  index: number | null;
  category: 'Good' | 'Satisfactory' | 'Moderately Polluted' | 'Poor' | 'Very Poor' | 'Severe' | 'Unavailable';
  color: string;
  severity: string;
};

/**
 * Computes official Indian National Air Quality Index (NAQI by CPCB) sub-index.
 * @param pm2_5 PM2.5 concentration in µg/m³
 * @param pm10 PM10 concentration in µg/m³
 * @returns IndiaNaqiResult containing index, category, hex color, and public severity statement
 */
export function calculateIndiaNaqi(pm2_5: number | null, pm10: number | null = null): IndiaNaqiResult {
  if ((pm2_5 === null || !Number.isFinite(pm2_5)) && (pm10 === null || !Number.isFinite(pm10))) {
    return { index: null, category: 'Unavailable', color: '#64748b', severity: 'Unknown' };
  }

  let sub25: number | null = null;
  if (pm2_5 !== null && Number.isFinite(pm2_5) && pm2_5 >= 0) {
    const c = pm2_5;
    if (c <= 30) sub25 = interpolateLinear(c, 0, 30, 0, 50);
    else if (c <= 60) sub25 = interpolateLinear(c, 31, 60, 51, 100);
    else if (c <= 90) sub25 = interpolateLinear(c, 61, 90, 101, 200);
    else if (c <= 120) sub25 = interpolateLinear(c, 91, 120, 201, 300);
    else if (c <= 250) sub25 = interpolateLinear(c, 121, 250, 301, 400);
    else sub25 = interpolateLinear(Math.min(c, 500), 251, 500, 401, 500);
  }

  let sub10: number | null = null;
  if (pm10 !== null && Number.isFinite(pm10) && pm10 >= 0) {
    const c = pm10;
    if (c <= 50) sub10 = interpolateLinear(c, 0, 50, 0, 50);
    else if (c <= 100) sub10 = interpolateLinear(c, 51, 100, 51, 100);
    else if (c <= 250) sub10 = interpolateLinear(c, 101, 250, 101, 200);
    else if (c <= 350) sub10 = interpolateLinear(c, 251, 350, 201, 300);
    else if (c <= 430) sub10 = interpolateLinear(c, 351, 430, 301, 400);
    else sub10 = interpolateLinear(Math.min(c, 500), 431, 500, 401, 500);
  }

  const index = Math.max(sub25 ?? 0, sub10 ?? 0);
  if (index <= 50) {
    return { index, category: 'Good', color: '#158456', severity: 'Minimal impact' };
  }
  if (index <= 100) {
    return { index, category: 'Satisfactory', color: '#22c55e', severity: 'Minor breathing discomfort to sensitive people' };
  }
  if (index <= 200) {
    return { index, category: 'Moderately Polluted', color: '#eab308', severity: 'Breathing discomfort to people with asthma and heart disease' };
  }
  if (index <= 300) {
    return { index, category: 'Poor', color: '#f97316', severity: 'Breathing discomfort to most people on prolonged exposure' };
  }
  if (index <= 400) {
    return { index, category: 'Very Poor', color: '#ef4444', severity: 'Respiratory illness to the people on prolonged exposure' };
  }
  return { index, category: 'Severe', color: '#7f1d1d', severity: 'Affects healthy people and seriously impacts those with existing diseases' };
}

/**
 * Calculates quantitative inhaled PM2.5 dose (µg) based on travel mode, speed, and minute ventilation.
 * @param mode Transportation mode (Walk, Cycle, Public transport, Solo car, Remote work)
 * @param distanceKm One-way trip distance in kilometers
 * @param pm2_5 Ambient outdoor PM2.5 concentration in µg/m³
 * @returns Calculated inhalation dose in µg, respiratory rate in L/min, and qualitative health risk
 */
export function calculateMinuteVentilationDose(
  mode: string,
  distanceKm: number,
  pm2_5: number | null
): { doseUg: number; ventilationRateLpm: number; relativeRisk: string } {
  const concentration = pm2_5 ?? 50; // fallback to moderate 50 µg/m3 if missing
  let speedKmH = DEFAULT_TRANSIT_SPEED_KMH;
  let ventilationRateLpm = DEFAULT_TRANSIT_VENTILATION_LPM;
  let penetrationFactor = ENCLOSED_CABIN_PENETRATION_FACTOR;

  if (mode === 'Walk') {
    speedKmH = WALK_SPEED_KMH;
    ventilationRateLpm = WALK_VENTILATION_LPM;
    penetrationFactor = 1.0;
  } else if (mode === 'Cycle') {
    speedKmH = CYCLE_SPEED_KMH;
    ventilationRateLpm = CYCLE_VENTILATION_LPM;
    penetrationFactor = 1.0;
  } else if (mode === 'Remote work') {
    return { doseUg: 0, ventilationRateLpm: REMOTE_WORK_VENTILATION_LPM, relativeRisk: 'Zero Commute Inhalation' };
  }

  const hours = distanceKm / speedKmH;
  const ventilationM3PerHr = (ventilationRateLpm * 60) / 1000;
  const doseUg = Math.round(hours * ventilationM3PerHr * concentration * penetrationFactor * 10) / 10;

  let relativeRisk = 'Low Exposure';
  if (doseUg > 100) relativeRisk = 'Critical Inhalation Hazard';
  else if (doseUg > 50) relativeRisk = 'Elevated Lung Deposition';
  else if (doseUg > 20) relativeRisk = 'Moderate Inhalation';

  return { doseUg, ventilationRateLpm, relativeRisk };
}

/**
 * Calculates specifications and CADR delivery of an open-science DIY Corsi-Rosenthal Box.
 * @param roomSqM Room floor area in square meters
 * @returns Clean Air Delivery Rate (CFM and m³/h), Air Changes per Hour (ACH), and cost comparison
 */
export function calculateCorsiRosenthalBox(roomSqM: number): {
  cadrCfm: number;
  cadrM3h: number;
  ach: number;
  costInr: number;
  costUsd: number;
  commercialEquivUsd: number;
} {
  const cadrCfm = CORSI_ROSENTHAL_CADR_CFM;
  const cadrM3h = Math.round(cadrCfm * CFM_TO_M3H_FACTOR);
  const roomVolumeM3 = roomSqM * STANDARD_CEILING_HEIGHT_METERS;
  const ach = Math.round((cadrM3h / roomVolumeM3) * 10) / 10;
  return {
    cadrCfm,
    cadrM3h,
    ach,
    costInr: CORSI_ROSENTHAL_COST_INR,
    costUsd: CORSI_ROSENTHAL_COST_USD,
    commercialEquivUsd: COMMERCIAL_EQUIVALENT_PURIFIER_USD,
  };
}
