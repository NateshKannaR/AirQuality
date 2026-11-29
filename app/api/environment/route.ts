import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getEnvironment } from '../../../lib/environment';
import { locationSchema } from '../../../lib/domain';
import { checkRateLimit } from '../../../lib/rateLimit';

const querySchema = locationSchema.extend({
  lat: z.string().trim().min(1).pipe(z.coerce.number<string>().min(-90).max(90)),
  lon: z.string().trim().min(1).pipe(z.coerce.number<string>().min(-180).max(180)),
});

export async function GET(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'anonymous-client';
  const { allowed, resetInSec } = checkRateLimit(`env:${ip}`, 60, 60000);
  if (!allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Please wait ${resetInSec} seconds.` },
      { status: 429 }
    );
  }

  const query = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!query.success) {
    return NextResponse.json(
      { error: 'Provide valid coordinates and a location name.' },
      { status: 400 }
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
      { status: 502 }
    );
  }
}
