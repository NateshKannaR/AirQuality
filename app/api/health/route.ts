import { NextResponse } from 'next/server';

/**
 * Handles GET requests to /api/health.
 * Provides a non-sensitive service readiness probe without exposing credentials or internals.
 */
export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'airwise-ai',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
