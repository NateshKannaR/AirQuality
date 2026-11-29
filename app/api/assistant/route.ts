import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { defaultProfile, demoEnvironment, profileSchema, sourceLabel } from '../../../lib/domain';
import { getEnvironment } from '../../../lib/environment';
import { recommendations, shouldUseRules } from '../../../lib/advice';
import { generateGuidance } from '../../../lib/provider';

const requestSchema = z.object({
  question: z.string().trim().min(1).max(700),
  profile: profileSchema,
  demo: z.boolean(),
  allowAI: z.boolean().default(false),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']), text: z.string().max(3500),
  })).max(6).default([]),
});

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > 26000) return NextResponse.json({ error: 'Conversation is too large.' }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch {
    return NextResponse.json({ error: 'Send a valid JSON request.' }, { status: 400 });
  }
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Check your question and household profile.' }, { status: 400 });
  const { question, profile, demo, allowAI, history } = parsed.data;
  const household = demo ? { ...profile, location: defaultProfile.location } : profile;
  const environment = demo ? demoEnvironment() : await getEnvironment(household.location);
  const fallback = recommendations(household, environment, question).reply;
  const generated = !demo && allowAI && !shouldUseRules(question)
    ? await generateGuidance(JSON.stringify({ question, household, history, environment, trustedGuidance: fallback }))
    : null;
  return NextResponse.json({ text: generated ?? fallback, mode: generated ? 'AI-generated' : 'Rules-based', source: sourceLabel(environment) });
}
