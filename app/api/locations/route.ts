import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { enforceRequestLimit } from '../../../lib/server/request-limit';

const resultSchema = z.object({
  results: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
        admin1: z.string().optional(),
        country: z.string().optional(),
        latitude: z.number(),
        longitude: z.number(),
      })
    )
    .optional(),
});

/**
 * Handles GET requests to /api/locations.
 * Proxies Open-Meteo geocoding lookup with strict query validation and redirect protection.
 */
export async function GET(request: NextRequest) {
  const limited = enforceRequestLimit(request, 'locations');
  if (limited) return limited;

  const query = z.string().trim().min(2).max(80).safeParse(request.nextUrl.searchParams.get('q'));
  if (!query.success) {
    return NextResponse.json(
      { error: 'Enter 2 to 80 characters.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const params = new URLSearchParams({
      name: query.data,
      count: '6',
      language: 'en',
    });
    const response = await fetch('https://geocoding-api.open-meteo.com/v1/search?' + params, {
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error('Location lookup unavailable');

    const data = resultSchema.parse(await response.json());
    return NextResponse.json(
      (data.results ?? []).map(place => ({
        id: place.id,
        name: [...new Set([place.name, place.admin1, place.country].filter(Boolean))].join(', ').slice(0, 120),
        lat: place.latitude,
        lon: place.longitude,
        country: place.country,
        admin1: place.admin1,
      }))
    );
  } catch {
    return NextResponse.json(
      { error: 'Location search is unavailable. Try again or use your device location.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
