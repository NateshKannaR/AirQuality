import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET as readEnvironment } from '../app/api/environment/route';
import { GET as checkHealth } from '../app/api/health/route';
import { GET as findLocations } from '../app/api/locations/route';
import {
  clearGuidanceCache,
  getCachedGuidance,
  hashGuidanceContext,
  setCachedGuidance,
} from '../lib/server/ai-cache';
import { stripControlChars } from '../lib/server/sanitize';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  clearGuidanceCache();
});

describe('API route handlers and security boundaries', () => {
  it('returns service readiness from /api/health with no-store header', async () => {
    const response = await checkHealth();
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const json = await response.json();
    expect(json).toMatchObject({ status: 'ok', service: 'airwise-ai' });
    expect(typeof json.uptimeSeconds).toBe('number');
  });

  it('rejects out-of-range coordinates on /api/environment with HTTP 400 and no-store', async () => {
    const response = await readEnvironment(
      new NextRequest('https://test.invalid/api/environment?name=Invalid&lat=95&lon=10')
    );
    expect(response.status).toBe(400);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });

  it('returns validated environment snapshots with CDN cache headers', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        Response.json({
          timezone: 'Asia/Kolkata',
          current: { time: 1700000000, us_aqi: 145, pm2_5: 55 },
        })
      )
    );
    const response = await readEnvironment(
      new NextRequest('https://test.invalid/api/environment?name=Delhi&lat=28.6&lon=77.2')
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toContain('s-maxage=180');
    const json = await response.json();
    expect(json.mode).toBe('model');
    expect(json.air.values.us_aqi).toBe(145);
  });

  it('rejects short /api/locations queries and maps upstream city results cleanly', async () => {
    const shortRes = await findLocations(
      new NextRequest('https://test.invalid/api/locations?q=a')
    );
    expect(shortRes.status).toBe(400);
    expect(shortRes.headers.get('Cache-Control')).toBe('no-store');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        Response.json({
          results: [
            {
              id: 10,
              name: 'Delhi',
              admin1: 'Delhi',
              country: 'India',
              latitude: 28.6139,
              longitude: 77.209,
            },
          ],
        })
      )
    );

    const validRes = await findLocations(
      new NextRequest('https://test.invalid/api/locations?q=Delhi')
    );
    expect(validRes.status).toBe(200);
    const places = await validRes.json();
    expect(places).toEqual([
      {
        id: 10,
        name: 'Delhi, India',
        lat: 28.6139,
        lon: 77.209,
        country: 'India',
        admin1: 'Delhi',
      },
    ]);
  });

  it('returns 502 on /api/locations when the upstream geocoder fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 503 })));
    const response = await findLocations(
      new NextRequest('https://test.invalid/api/locations?q=Delhi')
    );
    expect(response.status).toBe(502);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });
});

describe('Prompt sanitization and SHA-256 guidance LRU cache', () => {
  it('strips disallowed ASCII control characters while preserving tabs and newlines', () => {
    const dirty = 'Hello\x00\x07\x1F world\nLine2\x7F\tEnd';
    expect(stripControlChars(dirty)).toBe('Hello world\nLine2\tEnd');
    expect(stripControlChars('  abcdef  ', 4)).toBe('abcd');
  });

  it('caches AI guidance with deterministic SHA-256 keys, LRU eviction, and TTL expiry', () => {
    const now = 1_000_000;
    const keyA = hashGuidanceContext('prompt-a');
    expect(keyA).toHaveLength(16);
    expect(hashGuidanceContext('prompt-a')).toBe(keyA);

    setCachedGuidance(keyA, 'Guidance A', now);
    expect(getCachedGuidance(keyA, now + 1000)).toBe('Guidance A');
    expect(getCachedGuidance(keyA, now + 5 * 60 * 1000)).toBeNull();

    // Fill cache to capacity (100) and verify oldest unaccessed entry is evicted.
    clearGuidanceCache();
    for (let i = 0; i < 101; i += 1) {
      setCachedGuidance(`key-${i}`, `val-${i}`, now);
    }
    expect(getCachedGuidance('key-0', now + 10)).toBeNull();
    expect(getCachedGuidance('key-100', now + 10)).toBe('val-100');
  });
});
