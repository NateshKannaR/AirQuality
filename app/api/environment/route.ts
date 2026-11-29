import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getEnvironment } from '../../../lib/environment';
import { locationSchema } from '../../../lib/domain';
import { enforceRequestLimit } from '../../../lib/server/request-limit';

const querySchema = locationSchema.extend({
  lat: z.string().trim().min(1).pipe(z.coerce.number<string>().min(-90).max(90)),
  lon: z.string().trim().min(1).pipe(z.coerce.number<string>().min(-180).max(180)),
});

/**
 * Handles GET requests to /api/environment.
 * Validates latitude, longitude, and location label, then retrieves live Open-Meteo/CAMS snapshots.
 */
export async function GET(request: NextRequest) {
  const limited = enforceRequestLimit(request, 'environment');
  if (limited) return limited;

  const query = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!query.success) {
    return NextResponse.json(
      { error: 'Provide valid coordinates and a location name.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const environment = await getEnvironment(query.data);
    return NextResponse.json(environment, {
      headers: {
        'Cache-Control': 'public, s-maxage=180, stale-while-revalidate=300',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Environmental data provider is temporarily unreachable.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
