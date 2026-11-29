import { readJson } from '../../../lib/server/read-json';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { defaultProfile, demoEnvironment, profileSchema, sourceLabel } from '../../../lib/domain';
import { getEnvironment } from '../../../lib/environment';
import { recommendations, shouldUseRules } from '../../../lib/advice';
import { generateGuidance } from '../../../lib/provider';
import { enforceRequestLimit } from '../../../lib/server/request-limit';

const requestSchema = z.object({
  question: z.string().trim().min(1).max(800),
  profile: profileSchema,
  demo: z.boolean(),
  allowAI: z.boolean().default(false),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(4000),
      })
    )
    .max(8)
    .default([]),
});

/**
 * Handles POST requests to /api/assistant.
 * Enforces rate limits, bounded 32KB JSON reading, Zod validation, clinical rule fallback, and server-side AI gating.
 */
export async function POST(request: NextRequest) {
  const limited = enforceRequestLimit(request, 'assistant');
  if (limited) return limited;

  const body = await readJson(request, 32_000);
  if (!body.ok) {
    return NextResponse.json(
      { error: body.error },
      { status: body.status, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const parsed = requestSchema.safeParse(body.value);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Check your question and household profile parameters.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const { question, profile, demo, allowAI, history } = parsed.data;
  const household = demo ? { ...profile, location: defaultProfile.location } : profile;
  const environment = demo ? demoEnvironment() : await getEnvironment(household.location);

  const fallback = recommendations(household, environment, question).reply;

  const canUseAI = !demo && allowAI && !shouldUseRules(question);
  let generated: string | null = null;

  if (canUseAI) {
    const aiContext = JSON.stringify({
      question,
      householdProfile: {
        location: household.location.name,
        size: household.size,
        hasChildren: household.children,
        hasElderly: household.elderly,
        hasPets: household.pets,
        workStart: household.work,
        schoolStart: household.school,
        commuteMode: household.transport,
        housingType: household.home,
        ventilationType: household.ventilation,
        hasAirPurifier: household.purifier,
        budgetApproach: household.budget,
        lifestyleNotes: household.lifestyle,
      },
      environmentData: {
        usAQI: environment.air.values.us_aqi,
        pm2_5: environment.air.values.pm2_5,
        pm10: environment.air.values.pm10,
        nitrogenDioxide: environment.air.values.nitrogen_dioxide,
        ozone: environment.air.values.ozone,
        temperatureC: environment.weather.values.temperature_2m,
        humidityPercent: environment.weather.values.relative_humidity_2m,
        windSpeedKmH: environment.weather.values.wind_speed_10m,
        dataSource: sourceLabel(environment),
      },
      recentConversation: history.slice(-4),
      baselineScientificRecommendation: fallback,
    });

    generated = await generateGuidance(aiContext);
  }

  return NextResponse.json(
    {
      text: generated ?? fallback,
      mode: generated ? 'AI-generated' : 'Rules-based',
      source: sourceLabel(environment),
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
