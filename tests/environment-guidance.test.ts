import { describe, expect, it } from 'vitest';
import { airQualityAlerts } from '../lib/alerts';
import { ventilationAdvice } from '../lib/advice';
import { aqiCategory, calculateIndiaNaqi, calculateMinuteVentilationDose, defaultProfile, demoEnvironment, emptyEnvironment } from '../lib/domain';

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
