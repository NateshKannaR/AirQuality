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

export function travelSavings(distance: number, trips: number, factor: number): number {
  return Math.max(0, distance * trips * (travelModes[0].factor - factor));
}

// EPA greenhouse gas equivalency conversions
export function equivalencies(kgCO2e: number) {
  return {
    // 1 urban tree absorbs ~21.77 kg CO2e per year (approx 1.81 kg per month)
    treeMonths: Number((kgCO2e / 1.81).toFixed(1)),
    // Average gasoline car driving km (0.17 kg CO2e / km)
    carKmEquivalent: Number((kgCO2e / 0.17).toFixed(1)),
    // Smartphone full charges (~0.0082 kg CO2e per charge)
    phoneCharges: Math.round(kgCO2e / 0.0082),
  };
}
