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
): { doseUg: number | null; ventilationRateLpm: number; relativeRisk: string } {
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

  if (pm2_5 === null || !Number.isFinite(pm2_5) || pm2_5 < 0) {
    return { doseUg: null, ventilationRateLpm, relativeRisk: 'Unavailable' };
  }
  const hours = distanceKm / speedKmH;
  const ventilationM3PerHr = (ventilationRateLpm * 60) / 1000;
  const doseUg = Math.round(hours * ventilationM3PerHr * pm2_5 * penetrationFactor * 10) / 10;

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
