# Code Quality Architecture — AIRWISE AI

> **Evaluation Pillar:** Code Quality — Structure, Readability & Maintainability  
> **Repository:** [NateshKannaR/AirQuality](https://github.com/NateshKannaR/AirQuality)  
> **Live Deployment:** [https://airqualityai.vercel.app/](https://airqualityai.vercel.app/)

---

## 1. Layered Architectural Separation

AIRWISE AI separates pure domain mathematics, server API boundary logic, state hooks, shared UI primitives, and lazily loaded workspace features:

```text
app/
├── airwise.tsx                 # Workspace session, theme, and tab orchestrator
├── api/                        # Next.js App Router server endpoints
│   ├── assistant/route.ts      # POST: Bounded JSON, rate limit, sanitization, LRU cache, Gemini + rules fallback
│   ├── environment/route.ts    # GET: Coordinate validation & Open-Meteo/CAMS retrieval
│   ├── health/route.ts         # GET: Service readiness check (no-store)
│   └── locations/route.ts      # GET: Open-Meteo geocoding search proxy
├── components/                 # Reusable accessible UI primitives (memoized + useId)
│   ├── Brand.tsx
│   ├── ChecklistGroup.tsx
│   ├── NumberField.tsx
│   ├── SelectField.tsx
│   └── WorkspaceNavigation.tsx # Sidebar drawer & sticky topbar header
├── features/                   # Independently dynamically loaded views
│   ├── dashboard/              # Focused AQI Gauge, Recharts Trend Card & Memoized MetricCard
│   ├── Alerts.tsx
│   ├── Assistant.tsx
│   ├── Community.tsx
│   ├── Dashboard.tsx
│   ├── Household.tsx
│   ├── Impact.tsx
│   ├── Indoor.tsx
│   ├── Landing.tsx
│   ├── LocationSearch.tsx
│   ├── Mobility.tsx
│   └── Routine.tsx
├── hooks/                      # Deferred SSR-safe localStorage persistence & visibility-aware polling
└── styles/                     # Modular base tokens, layout, dashboard, tools & responsive CSS

lib/
├── domain/                     # Pure environmental math & schemas (zero React/DOM dependencies)
│   ├── aqi.ts                  # US EPA AQI & CPCB NAQI piecewise interpolation & WHO guidelines
│   ├── environment.ts          # Snapshots, timezone formatting & winter inversion criteria
│   ├── exposure.ts             # Minute-ventilation PM2.5 dose, AHAM CADR & Corsi-Rosenthal sizing
│   └── profile.ts              # Strict Zod schemas & demographic sensitivity scoring
├── server/                     # Request security & performance primitives
│   ├── ai-cache.ts             # SHA-256 hash-keyed bounded LRU cache (100 entries, 5-min TTL)
│   ├── read-json.ts            # Streaming UTF-8 body reader enforcing byte limit without Content-Length
│   ├── request-limit.ts        # Route-keyed IP quota enforcement with trusted-proxy detection
│   └── sanitize.ts             # ASCII control-character stripper
├── advice.ts                   # Deterministic 4-phase routine & clinical emergency rule router
├── alerts.ts                   # Threshold, forecast, stagnation & thunderstorm alert engine
├── domain.ts                   # Public domain barrel exports
├── environment.ts              # Resilient Promise.allSettled Open-Meteo air & weather loader
├── impact.ts                   # IPCC/DEFRA commute factors & EPA emission equivalencies
├── provider.ts                 # Server-side Gemini / OpenAI-compatible client with URL & model guards
└── rateLimit.ts                # Bounded fixed-window memory store with on-demand cleanup
```

---

## 2. TypeScript Compiler Strictness (`tsconfig.json`)

The codebase compiles with zero errors under strict TypeScript settings:
- `"strict": true`
- `"noUnusedLocals": true`
- `"noUnusedParameters": true`
- `"noImplicitReturns": true`
- `"noFallthroughCasesInSwitch": true`
- `"forceConsistentCasingInFileNames": true`

Zero `any` types are permitted across the repository (`@typescript-eslint/no-explicit-any: "error"`).

---

## 3. ESLint Discipline (`eslint.config.mjs`)

`npm run lint` executes `eslint . --max-warnings=0` enforcing:
- `eslint-config-next/core-web-vitals` & `eslint-config-next/typescript`
- `eqeqeq: ['error', 'always']`
- `no-var: 'error'` and `prefer-const: 'error'`
- `no-console: ['error', { allow: ['warn', 'error'] }]`
- `@typescript-eslint/no-explicit-any: 'error'`
- `@typescript-eslint/consistent-type-imports: 'error'`

---

## 4. Defensive Engineering & Clean Code Practices

- **No Silent NaN / Division by Zero**: Domain calculators (`calculateRoomCadr`, `calculateCorsiRosenthalBox`, `calculateMinuteVentilationDose`, `monthlyEmissionComparison`) guard `!Number.isFinite(...)` and non-positive values; `NumberField` clamps bounds cleanly on `blur`.
- **Single-Purpose Components & Custom Hooks**: Form fields, checklists, navigation drawers, location search, and AQI cards are factored into independent modules using shared CSS classes instead of duplicated inline styles.
- **Explicit JSDoc & Return Types**: Public domain functions, API handlers, and server helpers specify explicit TypeScript return types and JSDoc parameter/return contracts.
