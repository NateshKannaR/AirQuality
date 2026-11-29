import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getEnvironment } from '../../../lib/environment';
import { locationSchema } from '../../../lib/domain';

const querySchema = locationSchema.extend({
  lat: z.string().trim().min(1).pipe(z.coerce.number<string>().min(-90).max(90)),
  lon: z.string().trim().min(1).pipe(z.coerce.number<string>().min(-180).max(180)),
});

export async function GET(request: NextRequest) {
  const query = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!query.success) return NextResponse.json({ error: 'Provide valid coordinates and a location name.' }, { status: 400 });
  return NextResponse.json(await getEnvironment(query.data));
}
