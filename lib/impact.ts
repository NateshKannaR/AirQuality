export const travelModes = [
  { name: 'Solo car', factor: 0.17, speed: 24 },
  { name: 'Public transport', factor: 0.08, speed: 18 },
  { name: 'Carpool', factor: 0.085, speed: 24 },
  { name: 'Electric car', factor: 0.05, speed: 24 },
  { name: 'Cycle', factor: 0, speed: 15 },
  { name: 'Walk', factor: 0, speed: 4.5 },
  { name: 'Remote work', factor: 0, speed: 0 },
] as const;
export const electricityFactor = 0.4;

export function travelSavings(distance: number, trips: number, factor: number) {
  return distance * trips * (travelModes[0].factor - factor);
}
