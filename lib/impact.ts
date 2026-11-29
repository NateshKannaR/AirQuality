// Scientific greenhouse gas (CO2e) emissions modeling based on IPCC / DEFRA guidelines

export const travelModes = [
  { name: 'Solo car', factor: 0.17, speed: 24, description: 'Single-occupancy internal combustion vehicle' },
  { name: 'Public transport', factor: 0.08, speed: 18, description: 'Urban bus / rapid transit average mix' },
  { name: 'Carpool', factor: 0.085, speed: 24, description: 'Two occupants sharing passenger car' },
  { name: 'Electric car', factor: 0.05, speed: 24, description: 'Battery electric vehicle on grid mix' },
  { name: 'Cycle', factor: 0, speed: 15, description: 'Zero operational tailpipe emissions' },
  { name: 'Walk', factor: 0, speed: 4.5, description: 'Zero operational tailpipe emissions' },
  { name: 'Remote work', factor: 0, speed: 0, description: 'Eliminated round-trip commute' },
] as const;

export const electricityFactor = 0.4; // kg CO2e per kWh illustrative grid benchmark

export const TREE_MONTHLY_SEQUESTRATION_KG = 1.81; // 1 urban tree absorbs ~21.77 kg CO2e/year
export const CAR_KM_EMISSION_KG = 0.17; // Average gasoline car driving emissions per km
export const SMARTPHONE_CHARGE_EMISSION_KG = 0.0082; // Full smartphone charge carbon footprint

/**
 * Calculates monthly CO2e savings when replacing solo car driving with an alternative travel mode.
 * @param distance Distance per trip in km
 * @param trips Number of trips per month
 * @param factor Emission factor (kg CO2e / km) of alternative mode
 * @returns Kilograms of CO2e avoided
 */
export function travelSavings(distance: number, trips: number, factor: number): number {
  return Math.max(0, distance * trips * (travelModes[0].factor - factor));
}

/**
 * Translates saved CO2e emissions into tangible real-world equivalents according to EPA metrics.
 * @param kgCO2e Total kilograms of CO2e saved
 * @returns Equivalent tree-months of sequestration, car driving km avoided, and smartphone charges
 */
export function equivalencies(kgCO2e: number) {
  return {
    treeMonths: Number((kgCO2e / TREE_MONTHLY_SEQUESTRATION_KG).toFixed(1)),
    carKmEquivalent: Number((kgCO2e / CAR_KM_EMISSION_KG).toFixed(1)),
    phoneCharges: Math.round(kgCO2e / SMARTPHONE_CHARGE_EMISSION_KG),
  };
}
