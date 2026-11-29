/** Open-science DIY Corsi-Rosenthal box benchmark Clean Air Delivery Rate in CFM. */
export const CORSI_ROSENTHAL_CADR_CFM = 220;
/** Conversion factor from cubic feet per minute (CFM) to cubic meters per hour (m³/h). */
export const CFM_TO_M3H_FACTOR = 1.699;
/** Default ceiling height in meters used when room height is unspecified. */
export const STANDARD_CEILING_HEIGHT_METERS = 2.8;
/** Default AHAM AC-1 recommended target air changes per hour (ACH). */
export const DEFAULT_TARGET_ACH = 4.5;
/** Illustrative DIY material cost in INR for a 4-filter Corsi-Rosenthal box. */
export const CORSI_ROSENTHAL_COST_INR = 3800;
/** Illustrative DIY material cost in USD for a 4-filter Corsi-Rosenthal box. */
export const CORSI_ROSENTHAL_COST_USD = 45;
/** Illustrative benchmark retail price in USD for an equivalent commercial HEPA unit. */
export const COMMERCIAL_EQUIVALENT_PURIFIER_USD = 220;

export const DEFAULT_TRANSIT_SPEED_KMH = 25;
export const DEFAULT_TRANSIT_VENTILATION_LPM = 7.5;
export const ENCLOSED_CABIN_PENETRATION_FACTOR = 0.5;
export const WALK_SPEED_KMH = 4.5;
export const WALK_VENTILATION_LPM = 15;
export const CYCLE_SPEED_KMH = 15;
export const CYCLE_VENTILATION_LPM = 40;
export const REMOTE_WORK_VENTILATION_LPM = 6;

export type MinuteVentilationDose = {
  doseUg: number | null;
  ventilationRateLpm: number;
  relativeRisk: string;
};

export type RoomCadrSizing = {
  volumeM3: number;
  cadrM3h: number;
  cadrCfm: number;
};

export type CorsiRosenthalSpec = {
  cadrCfm: number;
  cadrM3h: number;
  ach: number;
  costInr: number;
  costUsd: number;
  commercialEquivUsd: number;
};

const safePositive = (value: number, fallback = 0): number =>
  Number.isFinite(value) && value > 0 ? value : fallback;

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
): MinuteVentilationDose {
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
    return {
      doseUg: 0,
      ventilationRateLpm: REMOTE_WORK_VENTILATION_LPM,
      relativeRisk: 'Zero Commute Inhalation',
    };
  }

  if (pm2_5 === null || !Number.isFinite(pm2_5) || pm2_5 < 0) {
    return { doseUg: null, ventilationRateLpm, relativeRisk: 'Unavailable' };
  }

  const safeDistance = safePositive(distanceKm, 0);
  const hours = safeDistance / speedKmH;
  const ventilationM3PerHr = (ventilationRateLpm * 60) / 1000;
  const doseUg = Math.round(hours * ventilationM3PerHr * pm2_5 * penetrationFactor * 10) / 10;

  let relativeRisk = 'Low Exposure';
  if (doseUg > 100) relativeRisk = 'Critical Inhalation Hazard';
  else if (doseUg > 50) relativeRisk = 'Elevated Lung Deposition';
  else if (doseUg > 20) relativeRisk = 'Moderate Inhalation';

  return { doseUg, ventilationRateLpm, relativeRisk };
}

/**
 * Calculates required air purifier Clean Air Delivery Rate (CADR) for a given room volume and target ACH.
 * @param roomAreaM2 Room floor area in square meters
 * @param ceilingHeightM Ceiling height in meters
 * @param targetAch Target Air Changes per Hour (defaults to 4.5)
 * @returns Room volume (m³), recommended CADR in m³/h, and equivalent CADR in CFM
 */
export function calculateRoomCadr(
  roomAreaM2: number,
  ceilingHeightM = STANDARD_CEILING_HEIGHT_METERS,
  targetAch = DEFAULT_TARGET_ACH
): RoomCadrSizing {
  const area = safePositive(roomAreaM2, 0);
  const height = safePositive(ceilingHeightM, 0);
  const ach = safePositive(targetAch, 0);
  const volumeM3 = Math.round(area * height * 10) / 10;
  const cadrM3h = Math.round(area * height * ach);
  const cadrCfm = Math.round(cadrM3h / CFM_TO_M3H_FACTOR);
  return { volumeM3, cadrM3h, cadrCfm };
}

/**
 * Calculates specifications and CADR delivery of an open-science DIY Corsi-Rosenthal Box.
 * @param roomSqM Room floor area in square meters
 * @param ceilingHeightM Room ceiling height in meters (defaults to standard 2.8m)
 * @returns Clean Air Delivery Rate (CFM and m³/h), Air Changes per Hour (ACH), and cost comparison
 */
export function calculateCorsiRosenthalBox(
  roomSqM: number,
  ceilingHeightM = STANDARD_CEILING_HEIGHT_METERS
): CorsiRosenthalSpec {
  const cadrCfm = CORSI_ROSENTHAL_CADR_CFM;
  const cadrM3h = Math.round(cadrCfm * CFM_TO_M3H_FACTOR);
  const safeArea = safePositive(roomSqM, 0);
  const safeHeight = safePositive(ceilingHeightM, 0);
  const roomVolumeM3 = safeArea * safeHeight;
  const ach = roomVolumeM3 > 0 ? Math.round((cadrM3h / roomVolumeM3) * 10) / 10 : 0;

  return {
    cadrCfm,
    cadrM3h,
    ach,
    costInr: CORSI_ROSENTHAL_COST_INR,
    costUsd: CORSI_ROSENTHAL_COST_USD,
    commercialEquivUsd: COMMERCIAL_EQUIVALENT_PURIFIER_USD,
  };
}
