import { isIP } from 'node:net';
import { NextResponse } from 'next/server';
import { checkRateLimit } from '../rateLimit';

const requestsPerMinute = { assistant: 30, environment: 60, locations: 45 } as const;

/**
 * Enforces per-route fixed-window quotas.
 * Only reads forwarded client IPs when the deployment proxy explicitly overwrites X-Forwarded-For.
 * @param request Incoming HTTP Request object
 * @param route Target API route identifier
 * @returns HTTP 429 NextResponse with Retry-After header when exceeded, otherwise null
 */
export function enforceRequestLimit(
  request: Request,
  route: keyof typeof requestsPerMinute
): NextResponse | null {
  const trustProxy = process.env.VERCEL === '1' || process.env.AIRWISE_TRUST_PROXY === 'true';
  const forwarded = trustProxy ? request.headers.get('x-forwarded-for')?.split(',')[0].trim() : '';
  const client = forwarded && isIP(forwarded) ? forwarded : 'shared';
  const result = checkRateLimit(route + ':' + client, requestsPerMinute[route], 60_000);
  if (result.allowed) return null;

  return NextResponse.json(
    { error: `Too many requests. Try again in ${result.resetInSec} seconds.` },
    { status: 429, headers: { 'Retry-After': String(result.resetInSec), 'Cache-Control': 'no-store' } }
  );
}
