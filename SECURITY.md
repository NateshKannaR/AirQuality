# Security Architecture — AIRWISE AI

> **Evaluation Pillar:** Security — Safe & Responsible Implementation  
> **Repository:** [NateshKannaR/AirQuality](https://github.com/NateshKannaR/AirQuality)

---

## 1. Server-Side Credential Isolation & Zero Client Telemetry

- **API Keys Never Exposed to Client**: `GEMINI_API_KEY`, `GOOGLE_API_KEY`, `AI_API_KEY`, and `AI_BASE_URL` are read exclusively inside server-side route handlers ([`lib/provider.ts`](lib/provider.ts)). No secret environment variables use `NEXT_PUBLIC_` prefixes.
- **Privacy-First Browser Storage**: Household profiles, custom AQI thresholds, indoor checklist progress, and filter check dates stay in browser `localStorage` and are never sent to external analytics trackers.
- **Explicit Consent for Live AI**: Live requests to Google Gemini require explicit opt-in (`allowAI === true`) and are automatically disabled in demo mode or when medical/emergency escalation rules trigger ([`app/api/assistant/route.ts`](app/api/assistant/route.ts)).

---

## 2. Input Validation, Payload Bounding & Prompt Hygiene

- **Strict Schema Validation (`zod`)**:
  - `POST /api/assistant`: Validates question length (1–800 chars), conversation history (max 8 turns), geographic bounds (`lat`: -90..90, `lon`: -180..180), household size (`1..30`), ISO clock strings, and enum transport/home/budget fields.
  - `GET /api/environment`: Coerces and bounds coordinates (`lat`, `lon`) and location string length (`1..120`).
  - `GET /api/locations`: Bounds search query `q` (`2..80` chars).
- **Streaming 32 KB Payload Cap (`lib/server/read-json.ts`)**: Streams request body chunks with a fatal UTF-8 `TextDecoder` and aborts immediately when decoded bytes exceed `32_000` bytes (`413 Payload Too Large`), protecting against missing or forged `Content-Length` headers.
- **Control Character Sanitization (`lib/server/sanitize.ts`)**: `stripControlChars()` strips disallowed ASCII control characters (`0x00–0x08`, `0x0B–0x0C`, `0x0E–0x1F`, `0x7F`) from user questions, location names, lifestyle notes, and chat history before JSON prompt serialization.
- **System Prompt Boundaries & Clinical Guardrails**: Instructions in [`lib/provider.ts`](lib/provider.ts) classify all user profile and chat inputs as untrusted data, prohibit diagnoses or prescription advice, and enforce emergency service escalation (`112` / `911`) via deterministic matching (`shouldUseRules`).

---

## 3. Outbound SSRF & Redirect Controls

- **HTTPS Protocol & Model Validation**: [`lib/provider.ts`](lib/provider.ts) validates that `model` matches `/^[a-zA-Z0-9._-]+$/` and that any configured `AI_BASE_URL` uses `https:` before issuing `fetch`.
- **No Unvalidated HTTP Redirects**: Outbound upstream fetches in [`lib/provider.ts`](lib/provider.ts), [`lib/environment.ts`](lib/environment.ts), and [`app/api/locations/route.ts`](app/api/locations/route.ts) specify `redirect: 'error'` and strict `AbortSignal.timeout(...)` limits (`6s–9.5s`).

---

## 4. Rate Limiting & HTTP Security Headers

- **Route-Keyed Fixed-Window Quotas (`lib/rateLimit.ts`, `lib/server/request-limit.ts`)**:
  - `/api/assistant`: 30 req/min
  - `/api/environment`: 60 req/min
  - `/api/locations`: 45 req/min
  - Bounded `MAX_BUCKETS = 10_000` with periodic expired-bucket cleanup and `429 Too Many Requests` + `Retry-After` responses.
  - Forwarded client IPs (`x-forwarded-for`) are validated with `node:net` `isIP` and trusted only when `VERCEL === '1'` or `AIRWISE_TRUST_PROXY === 'true'`.
- **No Schema Leak in Errors**: Invalid API inputs return generic HTTP 400 error strings without stack traces or internal Zod validation trees, with `Cache-Control: no-store`.
- **Hardened Security Headers (`next.config.ts`)**:
  - `Content-Security-Policy`: Restricts `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`, and explicit `connect-src` allowlist (`'self'`, Open-Meteo APIs, Google Generative Language API).
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`
  - `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Resource-Policy: same-origin`
  - `poweredByHeader: false`

---

## 5. Reporting a Vulnerability

If you discover a security issue in AIRWISE AI, please report it via GitHub Issues labeled `security` at [https://github.com/NateshKannaR/AirQuality/issues](https://github.com/NateshKannaR/AirQuality/issues).
