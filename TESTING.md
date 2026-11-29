# Testing & Verification Suite — AIRWISE AI

> **Evaluation Pillar:** Testing — Automated Unit, Integration, API Security, E2E & Accessibility Validation  
> **Repository:** [NateshKannaR/AirQuality](https://github.com/NateshKannaR/AirQuality)

---

## 1. Multi-Tier Test Architecture

AIRWISE AI enforces automated validation across pure scientific logic, API boundary security, browser workflows, and WCAG 2.1 AA accessibility:

```text
tests/
├── airwise.test.ts               # Core AQI interpolation, recommendations, rate limits & domain rules (51 tests)
├── api-routes.test.ts            # /api/health, /api/environment, /api/locations, sanitization & LRU cache (7 tests)
├── environment-guidance.test.ts  # Missing-data honesty, CADR sizing & emission edge cases (7 tests)
└── request-boundaries.test.ts    # Streaming 32KB JSON caps, UTF-8 split chunks, SSRF guards & consent gating (10 tests)

e2e/
├── accessibility.spec.ts         # @axe-core/playwright WCAG 2.0/2.1 A/AA scans (Light & Dark, Desktop & Mobile) + keyboard focus (4 tests)
├── navigation.ts                 # Shared Playwright workspace navigation helpers
└── workspace.spec.ts             # Full interactive E2E scenarios across Desktop Chrome & Mobile Pixel 7 (16 tests)
```

---

## 2. Observed Test Results

### Tier 1: Unit & API Integration Suite (`npm test` / Vitest 5.1.2)
- `tests/environment-guidance.test.ts`: **7 / 7 passed** (`133ms`)
- `tests/api-routes.test.ts`: **7 / 7 passed** (`66ms`)
- `tests/request-boundaries.test.ts`: **10 / 10 passed** (`170ms`)
- `tests/airwise.test.ts`: **51 / 51 passed** (`192ms`)
- **Total**: **4 / 4 files passed — 75 / 75 tests passed** (`1.82s`)

### Tier 2: Browser E2E & Accessibility Suite (`npm run test:e2e` / Playwright 1.65.1 + `@axe-core/playwright`)
- Projects: `desktop` (Desktop Chrome) and `mobile` (Pixel 7)
- **Total**: **20 / 20 browser & Axe-core tests passed** (`1.0m`)
  - Demo mode US AQI display, 24h forecast toggle, and expandable accessible hourly table
  - AI Assistant response, Family Profile updates, and Daily Routine synchronization
  - GHG Impact Calculator scenario switching (travel vs. electricity)
  - Persistent `localStorage` indoor checklists and alert threshold evaluation
  - Quick profile presets and dynamic height-aware AHAM AC-1 CADR + Corsi-Rosenthal sizing
  - City geocoding lookup region accessibility (`Matching cities`) and coordinate application
  - Live API outage (`502` / `503`) recovery banner, explicit `Unavailable` honesty across views, and Demo fallback
  - Automated WCAG 2.1 AA Axe-core scans across Landing + all 9 Workspace views in both Light & Dark themes
  - Keyboard drawer open (`Enter`), `Escape` focus recovery, and main landmark focus management

---

## 3. Verification Commands

```bash
# Run strict linting (--max-warnings=0), TypeScript checks, and all 75 Vitest tests
npm run check

# Build production Turbopack bundle
npm run build

# Run all 20 Playwright E2E and WCAG 2.1 AA accessibility checks (desktop + mobile)
npm run test:e2e
```
