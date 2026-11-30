import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../app/api/assistant/route';
import { defaultProfile } from '../lib/domain';
import { generateGuidance } from '../lib/provider';
import { checkRateLimit } from '../lib/rateLimit';
import { readJson } from '../lib/server/read-json';
import { enforceRequestLimit } from '../lib/server/request-limit';

afterEach(() => vi.useRealTimers());

describe('assistant privacy', () => {
  it('uses the selected OpenAI-compatible credentials and model when Gemini is also configured', async () => {
    vi.stubEnv('AI_PROVIDER', 'openai');
    vi.stubEnv('GEMINI_API_KEY', 'gemini-test-key');
    vi.stubEnv('GEMINI_MODEL', 'gemini-test-model');
    vi.stubEnv('AI_API_KEY', 'openai-test-key');
    vi.stubEnv('AI_MODEL', 'openai-test-model');
    const fetcher = vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: 'Guidance' } }] }));
    vi.stubGlobal('fetch', fetcher);

    expect(await generateGuidance('sample')).toBe('Guidance');
    const options = fetcher.mock.calls[0][1];
    expect(options.headers.Authorization).toBe('Bearer openai-test-key');
    expect(JSON.parse(options.body).model).toBe('openai-test-model');
    expect(options.redirect).toBe('error');
  });

  it('leaves a Gemini key unused when the selected OpenAI provider is missing its key', async () => {
    vi.stubEnv('AI_PROVIDER', 'openai');
    vi.stubEnv('GEMINI_API_KEY', 'gemini-test-key');
    vi.stubEnv('AI_API_KEY', '');
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    expect(await generateGuidance('sample')).toBeNull();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('uses rules for a live question when the caller omits AI consent', async () => {
    vi.stubEnv('AI_PROVIDER', 'gemini');
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(Response.json({ timezone: 'UTC' })));
    vi.stubGlobal('fetch', fetcher);
    const response = await POST(new NextRequest('https://test.invalid/api/assistant', {
      method: 'POST',
      body: JSON.stringify({ question: 'How should I commute?', profile: defaultProfile, demo: false }),
    }));
    expect(await response.json()).toMatchObject({ mode: 'Rules-based' });
    expect(fetcher.mock.calls.map(([url]) => new URL(url).hostname).sort()).toEqual([
      'air-quality-api.open-meteo.com', 'api.open-meteo.com',
    ]);
  });

  it('rejects non-https AI_BASE_URL and malformed model identifiers without outbound fetch', async () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);

    vi.stubEnv('AI_PROVIDER', 'openai');
    vi.stubEnv('AI_API_KEY', 'test-key');
    vi.stubEnv('AI_BASE_URL', 'http://127.0.0.1:8080/v1');
    expect(await generateGuidance('sample')).toBeNull();

    vi.stubEnv('AI_PROVIDER', 'gemini');
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    vi.stubEnv('GEMINI_MODEL', '../secret');
    expect(await generateGuidance('sample')).toBeNull();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('omits internal schema details and sets no-store on invalid assistant requests', async () => {
    const response = await POST(new NextRequest('https://test.invalid/api/assistant', {
      method: 'POST',
      body: JSON.stringify({ question: '', profile: defaultProfile, demo: true }),
    }));
    expect(response.status).toBe(400);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const json = await response.json();
    expect(json).toEqual({ error: 'Check your question and household profile parameters.' });
  });
});

describe('bounded requests', () => {
  function chunked(bytes: Uint8Array, offset: number) {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, offset));
        controller.enqueue(bytes.slice(offset));
        controller.close();
      },
    });
    return new NextRequest('https://test.invalid', { method: 'POST', body, duplex: 'half' });
  }

  it('accepts a UTF-8 character split across two chunks at the exact byte limit', async () => {
    const bytes = new TextEncoder().encode('"Delhi 🌿"');
    expect(await readJson(chunked(bytes, 9), bytes.length)).toEqual({ ok: true, value: 'Delhi 🌿' });
  });

  it('returns 413 when streamed bytes exceed the limit without a declared length', async () => {
    const bytes = new TextEncoder().encode('"Delhi 🌿"');
    expect(await readJson(chunked(bytes, 9), bytes.length - 1)).toMatchObject({ ok: false, status: 413 });
  });

  it('returns 413 when cleanup of an oversized stream fails', async () => {
    const cancel = vi.fn().mockRejectedValue(new Error('Stream cleanup failed'));
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array([1, 2, 3]));
      },
      cancel,
    });
    const request = new NextRequest('https://test.invalid', { method: 'POST', body, duplex: 'half' });

    expect(await readJson(request, 2)).toMatchObject({ ok: false, status: 413 });
    expect(cancel).toHaveBeenCalledOnce();
  });

  it('rejects an invalid UTF-8 request', async () => {
    expect(await readJson(chunked(new Uint8Array([34, 255, 34]), 1), 32)).toMatchObject({ ok: false, status: 400 });
  });

  it('opens a new fixed window at the exact expiration time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2030-01-01'));
    expect(checkRateLimit('boundary', 1, 1000).remaining).toBe(0);
    expect(checkRateLimit('boundary', 1, 1000).allowed).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(checkRateLimit('boundary', 1, 1000).allowed).toBe(true);
  });

  it('uses a shared quota and publishes a retry interval when proxy trust is disabled', () => {
    vi.stubEnv('VERCEL', '');
    vi.stubEnv('AIRWISE_TRUST_PROXY', '');
    const request = new Request('https://test.invalid');
    for (let i = 0; i < 45; i++) expect(enforceRequestLimit(request, 'locations')).toBeNull();
    const limit = enforceRequestLimit(request, 'locations');
    expect(limit?.status).toBe(429);
    expect(Number(limit?.headers.get('Retry-After'))).toBeGreaterThan(0);
  });
});
