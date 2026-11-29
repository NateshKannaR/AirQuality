# Security Policy for AIRWISE AI

## Overview
AIRWISE AI is an environmental health assistant engineered with defense-in-depth principles. The application enforces server-side API key containment, strict input validation, in-memory rate limiting, and HTTP security response headers.

## Supported Versions
| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Security Controls & Implementation
1. **Server-Side API Key Isolation**: All Gemini AI credentials (`GEMINI_API_KEY`, `GOOGLE_API_KEY`) remain strictly encapsulated on the Next.js server runtime. No API keys are ever transmitted to or exposed in the client browser.
2. **Strict Zod Input Validation**: Every API route (`/api/assistant`, `/api/environment`, `/api/locations`) enforces schema bounds on request payloads, coordinates (-90 to +90 lat, -180 to +180 lon), and string lengths.
3. **Request quotas.** Fixed windows and bounded storage limit requests per server instance. Forwarded client addresses are trusted on Vercel or when a self-hosted deployment explicitly trusts its proxy. Other installations use a shared quota per route.
4. **Prompt Injection & AI Guardrails**: The AI orchestration system treats all user queries and profile values strictly as untrusted data inputs, and instructs the provider to avoid diagnoses and prescription changes.
5. **Content Security Policy (CSP)**: Enterprise HTTP headers in `next.config.ts` restrict script, frame, object, and connection origins with `Strict-Transport-Security` (HSTS), `X-Frame-Options: DENY`, and `X-Content-Type-Options: nosniff`.

## Reporting a Vulnerability
If you discover a security vulnerability in AIRWISE AI, please report it privately via GitHub Security Advisories or by creating an issue labeled `security` on https://github.com/NateshKannaR/AirQuality/issues. We will acknowledge receipt within 48 hours and work on a prompt remediation.
