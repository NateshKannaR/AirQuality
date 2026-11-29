import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { defaultProfile, demoEnvironment, profileSchema, sourceLabel } from '../../../lib/domain';
import { getEnvironment } from '../../../lib/environment';
import { recommendations, shouldUseRules } from '../../../lib/advice';
import { generateGuidance } from '../../../lib/provider';
import { checkRateLimit } from '../../../lib/rateLimit';

const requestSchema = z.object({
  question: z.string().trim().min(1).max(800),
  profile: profileSchema,
  demo: z.boolean(),
  allowAI: z.boolean().default(true),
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

export async function POST(request: NextRequest) {
  // Client IP rate limiting
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'anonymous-client';
  const { allowed, resetInSec } = checkRateLimit(`assistant:${ip}`, 30, 60000);
  if (!allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Please wait ${resetInSec} seconds before sending another message.` },
      { status: 429 }
    );
  }

  const raw = await request.text();
  if (raw.length > 32000) {
    return NextResponse.json({ error: 'Conversation payload is too large.' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request format.' }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Check your question and household profile parameters.', details: parsed.error.format() },
      { status: 400 }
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

  return NextResponse.json({
    text: generated ?? fallback,
    mode: generated ? 'AI-generated' : 'Rules-based',
    source: sourceLabel(environment),
  });
}
