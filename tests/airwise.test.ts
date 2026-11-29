import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';
import { GET as readAir } from '../app/api/environment/route';
import { GET as findLocations } from '../app/api/locations/route';
import { POST as ask } from '../app/api/assistant/route';
import { recommendations, shouldUseRules } from '../lib/advice';
import {
  aqiCategory,
  calculateCorsiRosenthalBox,
  calculateIndiaNaqi,
  calculateMinuteVentilationDose,
  calculateUsAqi,
  defaultProfile,
  demoEnvironment,
  emptyEnvironment,
  householdSensitivity,
  isWinterInversionRisk,
  profileSchema,
  sampleProfiles,
  whoGuidelines,
} from '../lib/domain';
import { getEnvironment } from '../lib/environment';
import { equivalencies, travelSavings } from '../lib/impact';
import { generateGuidance } from '../lib/provider';
import { checkRateLimit } from '../lib/rateLimit';

describe('US AQI categories', () => {
  it.each([
    [null, 'Unavailable'],
    [-1, 'Unavailable'],
    [NaN, 'Unavailable'],
    [0, 'Good'],
    [50, 'Good'],
    [51, 'Moderate'],
    [100, 'Moderate'],
    [101, 'Unhealthy for sensitive groups'],
    [150, 'Unhealthy for sensitive groups'],
    [151, 'Unhealthy'],
    [200, 'Unhealthy'],
    [201, 'Very unhealthy'],
    [300, 'Very unhealthy'],
    [301, 'Hazardous'],
  ])('categorizes %s as %s', (value, expected) =>
    expect(aqiCategory(value).name).toBe(expected)
  );
});

describe('profile and recommendations', () => {
  it('accepts a complete profile', () =>
    expect(profileSchema.parse(defaultProfile)).toEqual(defaultProfile));

  it.each([
    { size: 0 },
    { location: { name: 'Invalid', lat: 91, lon: 0 } },
    { work: '27:00' },
    { transport: 'Plane' },
  ])('rejects %j', overrides =>
    expect(profileSchema.safeParse({ ...defaultProfile, ...overrides }).success).toBe(false)
  );

  it('adapts guidance to high AQI, forecast and household equipment', () => {
    const result = recommendations(
      { ...defaultProfile, purifier: true },
      demoEnvironment(0),
      'What about my windows?'
    );
    expect(result.actions[0].priority).toBe('High');
    expect(result.actions[3].action).toMatch(/maintain your purifier/);
    expect(result.reply).toMatch(/if indoor air is cleaner/);
    expect(result.reply).toMatch(/Simulated/);
  });

  it('handles unavailable air without inventing measurements', () => {
    expect(recommendations(defaultProfile, emptyEnvironment()).reply).toMatch(
      /Current AQI is missing/
    );
  });

  it('routes emergency queries to local emergency guidance', () => {
    expect(shouldUseRules('I cannot breathe')).toBe(true);
    expect(recommendations(defaultProfile, emptyEnvironment(), 'I cannot breathe').reply).toMatch(
      /emergency services/
    );
  });

  it('calculates one monthly travel scenario', () =>
    expect(travelSavings(8, 10, 0.08)).toBeCloseTo(7.2));
});

describe('environmental scientific metrics & risk assessment', () => {
  it('verifies WHO 2021 air quality guideline benchmark thresholds', () => {
    expect(whoGuidelines.pm2_5.limit).toBe(15);
    expect(whoGuidelines.pm10.limit).toBe(45);
    expect(whoGuidelines.nitrogen_dioxide.limit).toBe(25);
    expect(whoGuidelines.ozone.limit).toBe(100);
    expect(whoGuidelines.carbon_monoxide.limit).toBe(4000);
  });

  it('evaluates household vulnerability based on demographics', () => {
    const high = householdSensitivity(defaultProfile);
    expect(high.level).toBe('High');
    expect(high.tags).toContain('Children');
    expect(high.tags).toContain('Older adults');

    const standard = householdSensitivity({
      ...defaultProfile,
      children: false,
      elderly: false,
      pets: false,
    });
    expect(standard.level).toBe('Standard');
  });

  it('identifies winter thermal inversion and stagnation risk', () => {
    const demoEnv = demoEnvironment(0);
    // Demo env has wind = 8, temp = 19
    expect(isWinterInversionRisk(demoEnv)).toBe(false);

    const stagnantEnv = {
      ...demoEnv,
      weather: {
        ...demoEnv.weather,
        values: {
          ...demoEnv.weather.values,
          wind_speed_10m: 4,
          temperature_2m: 14,
        },
      },
    };
    expect(isWinterInversionRisk(stagnantEnv)).toBe(true);
  });

  it('calculates EPA real-world equivalencies accurately', () => {
    const equiv = equivalencies(18.1);
    expect(equiv.treeMonths).toBeCloseTo(10, 0);
    expect(equiv.carKmEquivalent).toBeCloseTo(106.5, 0);
    expect(equiv.phoneCharges).toBeGreaterThan(2000);
  });

  it('validates all quick scenario presets against the Zod profile schema', () => {
    for (const [, item] of Object.entries(sampleProfiles)) {
      expect(profileSchema.parse(item.profile)).toBeDefined();
    }
  });

  it('enforces sliding-window rate limiting', () => {
    const id = 'test-client-' + Date.now();
    const first = checkRateLimit(id, 2, 5000);
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);

    const second = checkRateLimit(id, 2, 5000);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);

    const third = checkRateLimit(id, 2, 5000);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
  });
});

describe('environment API', () => {
  it('rejects invalid or empty coordinates', async () => {
    const result = await readAir(
      new NextRequest('https://airwise.test/api/environment?lat=&lon=91&name=Delhi')
    );
    expect(result.status).toBe(400);
  });

  it('preserves missing pollutant data and keeps successful weather when air fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockRejectedValueOnce(new Error('Timeout'))
        .mockResolvedValueOnce(
          Response.json({
            timezone: 'Asia/Kolkata',
            current: { time: 100, temperature_2m: 19 },
          })
        )
    );
    const data = await getEnvironment(defaultProfile.location);
    expect(data.mode).toBe('model');
    expect(data.air.values.us_aqi).toBeNull();
    expect(data.weather.values.temperature_2m).toBe(19);
    expect(data.weather.values.wind_speed_10m).toBeNull();
  });

  it('handles two upstream errors without substituting demo data', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })));
    const data = await getEnvironment(defaultProfile.location);
    expect(data.mode).toBe('unavailable');
    expect(data.series).toEqual([]);
  });

  it('uses source-provided index and keeps gaps in the forecast', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(
          Response.json({
            timezone: 'Asia/Kolkata',
            current: { time: 3600, us_aqi: 168, pm2_5: 42 },
            hourly: { time: [3600, 7200], us_aqi: [168, null] },
          })
        )
        .mockResolvedValueOnce(Response.json({ timezone: 'Asia/Kolkata' }))
    );
    const result = await getEnvironment(defaultProfile.location, 3600000);
    expect(result.air.values.us_aqi).toBe(168);
    expect(result.series[1]).toEqual({ time: 7200000, aqi: null });
  });

  it('validates city searches', async () => {
    const result = await findLocations(new NextRequest('https://airwise.test/api/locations?q=x'));
    expect(result.status).toBe(400);
  });
});

describe('assistant', () => {
  function request(body: unknown) {
    return new NextRequest('https://airwise.test/api/assistant', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  it('rejects invalid prompts', async () =>
    expect((await ask(request({ question: ' ' }))).status).toBe(400));

  it('responds with deterministic demo guidance without external services', async () => {
    const provider = vi.fn();
    vi.stubGlobal('fetch', provider);
    const response = await ask(
      request({ question: 'Can I walk?', profile: defaultProfile, demo: true, allowAI: true })
    );
    expect(await response.json()).toMatchObject({
      mode: 'Rules-based',
      source: 'Simulated New Delhi demo data',
    });
    expect(provider).not.toHaveBeenCalled();
  });

  it('uses rules with missing credentials', async () => {
    vi.stubEnv('AI_API_KEY', '');
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.stubEnv('GOOGLE_API_KEY', '');
    expect(await generateGuidance('context')).toBeNull();
  });

  it.each([
    ['openai', { choices: [{ message: { content: 'Scoped guidance.' } }] }],
    ['gemini', { candidates: [{ content: { parts: [{ text: 'Scoped guidance.' }] } }] }],
  ])('parses %s responses and falls back on errors', async (provider, payload) => {
    vi.stubEnv('AI_PROVIDER', provider);
    vi.stubEnv('AI_API_KEY', 'test-key');
    vi.stubEnv('AI_MODEL', 'test-model');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(Response.json(payload)).mockRejectedValueOnce(new Error('offline'))
    );
    expect(await generateGuidance('context')).toBe('Scoped guidance.');
    expect(await generateGuidance('context')).toBeNull();
  });

  describe('dual standard AQI and environmental physics calculations', () => {
    it('calculates revised US EPA 2024 AQI piecewise linear values', () => {
      expect(calculateUsAqi(null, null)).toBeNull();
      expect(calculateUsAqi(8.0)).toBeLessThanOrEqual(50);
      expect(calculateUsAqi(25.0)).toBeGreaterThan(50);
      expect(calculateUsAqi(25.0)).toBeLessThanOrEqual(100);
      expect(calculateUsAqi(78.0)).toBeGreaterThan(150);
      expect(calculateUsAqi(78.0)).toBeLessThanOrEqual(200);
    });

    it('calculates Indian CPCB National AQI (NAQI) sub-indices', () => {
      expect(calculateIndiaNaqi(null, null).index).toBeNull();
      const good = calculateIndiaNaqi(20, 40);
      expect(good.category).toBe('Good');
      expect(good.index).toBeLessThanOrEqual(50);

      const satisfactory = calculateIndiaNaqi(45, 80);
      expect(satisfactory.category).toBe('Satisfactory');

      const moderate = calculateIndiaNaqi(78, 140);
      expect(moderate.category).toBe('Moderately Polluted');

      const severe = calculateIndiaNaqi(300, 480);
      expect(severe.category).toBe('Severe');
      expect(severe.index).toBeGreaterThan(400);
    });

    it('calculates minute ventilation and inhaled PM2.5 particulate lung dose', () => {
      const cycleDose = calculateMinuteVentilationDose('Cycle', 10, 80);
      const transitDose = calculateMinuteVentilationDose('Public transport', 10, 80);
      const remoteDose = calculateMinuteVentilationDose('Remote work', 10, 80);

      expect(cycleDose.doseUg).toBeGreaterThan(transitDose.doseUg * 5);
      expect(cycleDose.ventilationRateLpm).toBe(40);
      expect(remoteDose.doseUg).toBe(0);
    });

    it('calculates Corsi-Rosenthal Box DIY Clean Air metrics and cost efficiency', () => {
      const cr = calculateCorsiRosenthalBox(25);
      expect(cr.cadrCfm).toBe(220);
      expect(cr.ach).toBeGreaterThan(4);
      expect(cr.costUsd).toBeLessThan(60);
      expect(cr.commercialEquivUsd).toBeGreaterThan(200);
    });

    it('validates HTTP 413 for conversation payloads exceeding 32KB', async () => {
      const largeQuestion = 'a'.repeat(33000);
      const response = await ask(
        new NextRequest('https://airwise.test/api/assistant', {
          method: 'POST',
          body: largeQuestion,
        })
      );
      expect(response.status).toBe(413);
    });

    it('validates HTTP 400 for malformed JSON request bodies', async () => {
      const response = await ask(
        new NextRequest('https://airwise.test/api/assistant', {
          method: 'POST',
          body: '{ invalid json',
        })
      );
      expect(response.status).toBe(400);
    });

    it('tests US AQI 2024 piecewise linear interpolation boundary values', () => {
      expect(calculateUsAqi(0.0)).toBe(0);
      expect(calculateUsAqi(9.0)).toBe(50);
      expect(calculateUsAqi(9.1)).toBe(51);
      expect(calculateUsAqi(35.4)).toBe(100);
      expect(calculateUsAqi(35.5)).toBe(101);
      expect(calculateUsAqi(55.4)).toBe(150);
      expect(calculateUsAqi(55.5)).toBe(151);
      expect(calculateUsAqi(125.4)).toBe(200);
      expect(calculateUsAqi(125.5)).toBe(201);
      expect(calculateUsAqi(225.4)).toBe(300);
      expect(calculateUsAqi(225.5)).toBe(301);
      expect(calculateUsAqi(325.4)).toBe(400);
      expect(calculateUsAqi(500.4)).toBe(500);
    });

    it('tests India CPCB NAQI piecewise linear interpolation boundary values', () => {
      expect(calculateIndiaNaqi(0, 0).index).toBe(0);
      expect(calculateIndiaNaqi(30, 0).index).toBe(50);
      expect(calculateIndiaNaqi(31, 0).index).toBe(51);
      expect(calculateIndiaNaqi(60, 0).index).toBe(100);
      expect(calculateIndiaNaqi(61, 0).index).toBe(101);
      expect(calculateIndiaNaqi(90, 0).index).toBe(200);
      expect(calculateIndiaNaqi(91, 0).index).toBe(201);
      expect(calculateIndiaNaqi(120, 0).index).toBe(300);
      expect(calculateIndiaNaqi(121, 0).index).toBe(301);
      expect(calculateIndiaNaqi(250, 0).index).toBe(400);
      expect(calculateIndiaNaqi(251, 0).index).toBe(401);
      expect(calculateIndiaNaqi(500, 0).index).toBe(500);
    });

    it('tests US EPA AQI PM10 breakpoint interpolation across full spectrum', () => {
      expect(calculateUsAqi(null, 54)).toBe(50);
      expect(calculateUsAqi(null, 55)).toBe(51);
      expect(calculateUsAqi(null, 154)).toBe(100);
      expect(calculateUsAqi(null, 155)).toBe(101);
      expect(calculateUsAqi(null, 254)).toBe(150);
      expect(calculateUsAqi(null, 255)).toBe(151);
      expect(calculateUsAqi(null, 354)).toBe(200);
      expect(calculateUsAqi(null, 355)).toBe(201);
      expect(calculateUsAqi(null, 424)).toBe(300);
      expect(calculateUsAqi(null, 425)).toBe(301);
      expect(calculateUsAqi(null, 504)).toBe(400);
      expect(calculateUsAqi(null, 604)).toBe(500);
    });

    it('tests India CPCB NAQI PM10 breakpoint interpolation across full spectrum', () => {
      expect(calculateIndiaNaqi(0, 50).index).toBe(50);
      expect(calculateIndiaNaqi(0, 51).index).toBe(51);
      expect(calculateIndiaNaqi(0, 100).index).toBe(100);
      expect(calculateIndiaNaqi(0, 101).index).toBe(101);
      expect(calculateIndiaNaqi(0, 250).index).toBe(200);
      expect(calculateIndiaNaqi(0, 251).index).toBe(201);
      expect(calculateIndiaNaqi(0, 350).index).toBe(300);
      expect(calculateIndiaNaqi(0, 351).index).toBe(301);
      expect(calculateIndiaNaqi(0, 430).index).toBe(400);
      expect(calculateIndiaNaqi(0, 431).index).toBe(401);
      expect(calculateIndiaNaqi(0, 500).index).toBe(500);
    });

    it('verifies client IP isolation under sliding-window rate limiter', () => {
      const clientA = 'isolated-client-a-' + Date.now();
      const clientB = 'isolated-client-b-' + Date.now();

      // Exhaust client A quota
      checkRateLimit(clientA, 1, 10000);
      const blockedA = checkRateLimit(clientA, 1, 10000);
      expect(blockedA.allowed).toBe(false);

      // Client B should remain unconstrained
      const allowedB = checkRateLimit(clientB, 1, 10000);
      expect(allowedB.allowed).toBe(true);
      expect(allowedB.remaining).toBe(0);
    });

    it('verifies emission factors and zero-tailpipe modes in mobility model', () => {
      expect(travelSavings(10, 5, 0)).toBeCloseTo(8.5); // 10 * 5 * 0.17
      expect(travelSavings(0, 10, 0)).toBe(0);
      expect(travelSavings(10, 0, 0)).toBe(0);
    });
  });
});
