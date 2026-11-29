import { describe, expect, it } from 'vitest';
import { airQualityAlerts } from '../lib/alerts';
import { ventilationAdvice } from '../lib/advice';
import {
  aqiCategory,
  calculateCorsiRosenthalBox,
  calculateIndiaNaqi,
  calculateMinuteVentilationDose,
  calculateRoomCadr,
  defaultProfile,
  demoEnvironment,
  emptyEnvironment,
} from '../lib/domain';
import { monthlyEmissionComparison } from '../lib/impact';

describe('advice when environmental inputs are missing', () => {
  it('reports missing information for each alert', () => {
    for (const alert of airQualityAlerts(emptyEnvironment(), 151)) expect(alert.label).toBe('Unavailable');
  });
  it('keeps air and forecast alerts available during a weather outage', () => {
    const environment = demoEnvironment(0);
    environment.weather = emptyEnvironment().weather;
    const alerts = airQualityAlerts(environment, 160);
    expect(alerts.map(alert => alert.label)).toEqual(['Threshold reached', 'Threshold forecast', 'Unavailable', 'Unavailable']);
  });
  it('requires outdoor data for window advice', () => {
    expect(ventilationAdvice(defaultProfile, emptyEnvironment())).toMatch(/check outdoor air/i);
  });
  it('distinguishes missing particulate exposure from a measured zero', () => {
    expect(calculateMinuteVentilationDose('Walk', 3, null).doseUg).toBeNull();
    expect(calculateMinuteVentilationDose('Walk', 3, 0).doseUg).toBe(0);
  });
  it('reports invalid particulate indices as unavailable', () => {
    expect(calculateIndiaNaqi(-1, null).index).toBeNull();
    expect(aqiCategory(-1).name).toBe('Unavailable');
  });
});

describe('domain sizing and emission edge cases', () => {
  it('computes room CADR and DIY Corsi-Rosenthal ACH using the supplied ceiling height', () => {
    const standardCadr = calculateRoomCadr(20, 2.8);
    expect(standardCadr).toEqual({ volumeM3: 56, cadrM3h: 252, cadrCfm: 148 });

    const standardBox = calculateCorsiRosenthalBox(20, 2.8);
    const tallBox = calculateCorsiRosenthalBox(20, 4.0);
    expect(tallBox.ach).toBeLessThan(standardBox.ach);
  });

  it('guards non-finite and non-positive sizing and emission inputs against NaN or Infinity', () => {
    expect(calculateRoomCadr(Number.NaN, 2.8)).toEqual({ volumeM3: 0, cadrM3h: 0, cadrCfm: 0 });
    expect(calculateCorsiRosenthalBox(0, 2.8).ach).toBe(0);
    expect(calculateCorsiRosenthalBox(20, Number.NaN).ach).toBe(0);

    const safeTravel = monthlyEmissionComparison('Public transport', Number.NaN, -5, 0);
    expect(safeTravel).toEqual({ baseline: 0, saving: 0, alternative: 0, isElectricity: false });

    const electricity = monthlyEmissionComparison('electricity', 0, 0, 10);
    expect(electricity).toEqual({ baseline: 4, saving: 4, alternative: 0, isElectricity: true });
  });
});
