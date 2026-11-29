/** WHO 2021 Global Air Quality Guideline threshold reference limits. */
export const whoGuidelines: Record<string, { limit: number; unit: string; period: string }> = {
  pm2_5: { limit: 15, unit: 'µg/m³', period: '24-hour mean' },
  pm10: { limit: 45, unit: 'µg/m³', period: '24-hour mean' },
  nitrogen_dioxide: { limit: 25, unit: 'µg/m³', period: '24-hour mean' },
  ozone: { limit: 100, unit: 'µg/m³', period: '8-hour mean' },
  carbon_monoxide: { limit: 4000, unit: 'µg/m³', period: '24-hour mean' },
};

export type AqiCategoryResult = {
  name: string;
  color: string;
  severity: string;
  summary: string;
  healthAdvice: string;
};

/**
 * Maps a numeric US EPA AQI reading to its corresponding health category, display color, and guidance.
 * @param value Numeric US AQI value or null when unavailable
 * @returns Category metadata and household guidance
 */
export function aqiCategory(value: number | null): AqiCategoryResult {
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

type Band = readonly [
  concentrationLow: number, concentrationHigh: number, indexLow: number, indexHigh: number,
];

// US EPA AQS, 24-hour particulate averages. The display caps the index at 500.
// https://aqs.epa.gov/aqsweb/documents/codetables/aqi_breakpoints.html
const usFine: Band[] = [
  [0, 9, 0, 50], [9.1, 35.4, 51, 100], [35.5, 55.4, 101, 150],
  [55.5, 125.4, 151, 200], [125.5, 225.4, 201, 300], [225.5, 325.4, 301, 500],
];
const usCoarse: Band[] = [
  [0, 54, 0, 50], [55, 154, 51, 100], [155, 254, 101, 150], [255, 354, 151, 200],
  [355, 424, 201, 300], [425, 604, 301, 500],
];

// Illustrative Indian particulate sub-indices, with the open-ended severe bands
// bounded at 500 for this display. A complete NAQI requires additional pollutants.
const indiaFine: Band[] = [
  [0, 30, 0, 50], [31, 60, 51, 100], [61, 90, 101, 200], [91, 120, 201, 300],
  [121, 250, 301, 400], [251, 500, 401, 500],
];
const indiaCoarse: Band[] = [
  [0, 50, 0, 50], [51, 100, 51, 100], [101, 250, 101, 200], [251, 350, 201, 300],
  [351, 430, 301, 400], [431, 500, 401, 500],
];

function subIndex(concentration: number | null, bands: Band[], precision: 1 | 10): number | null {
  if (concentration === null || !Number.isFinite(concentration) || concentration < 0) return null;
  const value = Math.floor(concentration * precision) / precision;
  const band = bands.find(([, high]) => value <= high);
  if (!band) return 500;
  const [low, high, indexLow, indexHigh] = band;
  return Math.round(indexLow + (value - low) * (indexHigh - indexLow) / (high - low));
}

function maximumAvailable(first: number | null, second: number | null): number | null {
  if (first === null) return second;
  return second === null ? first : Math.max(first, second);
}

/**
 * Computes the US EPA Air Quality Index from 24-hour mean PM2.5 and PM10 concentrations in µg/m³.
 * @param pm2_5 Fine particulate concentration (µg/m³) or null
 * @param pm10 Coarse particulate concentration (µg/m³) or null
 * @returns Computed US AQI capped at 500, or null if both inputs are unavailable
 */
export function calculateUsAqi(pm2_5: number | null, pm10: number | null = null): number | null {
  return maximumAvailable(subIndex(pm2_5, usFine, 10), subIndex(pm10, usCoarse, 1));
}

export type IndiaNaqiResult = {
  index: number | null;
  category: 'Good' | 'Satisfactory' | 'Moderately Polluted' | 'Poor' | 'Very Poor' | 'Severe' | 'Unavailable';
  color: string;
  severity: string;
};

/**
 * Computes an illustrative particulate sub-index under India's CPCB National AQI breakpoints.
 * @param pm2_5 Fine particulate concentration (µg/m³) or null
 * @param pm10 Coarse particulate concentration (µg/m³) or null
 * @returns Sub-index score, category, display color, and severity note
 */
export function calculateIndiaNaqi(pm2_5: number | null, pm10: number | null): IndiaNaqiResult {
  const index = maximumAvailable(subIndex(pm2_5, indiaFine, 1), subIndex(pm10, indiaCoarse, 1));
  if (index === null) return { index, category: 'Unavailable', color: '#64748b', severity: 'Unknown' };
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
