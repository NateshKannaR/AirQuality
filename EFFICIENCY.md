# Efficiency & Resource Optimization — AIRWISE AI

> **Evaluation Pillar:** Efficiency — Optimal Use of Network, Compute & Bundle Resources  
> **Repository:** [NateshKannaR/AirQuality](https://github.com/NateshKannaR/AirQuality)

---

## 1. Route-Level Dynamic Code Splitting

[`app/airwise.tsx`](app/airwise.tsx) loads workspace feature views lazily with `next/dynamic`:
- Initial landing page visits download zero dashboard, Recharts, CADR calculator, or assistant UI chunks until the user enters the workspace.
- Each feature tab (`Dashboard`, `Assistant`, `Routine`, `Household`, `Indoor`, `Mobility`, `Community`, `Alerts`, `Impact`) resolves its own modular chunk on demand with an accessible `<p role="status">` loading indicator.

---

## 2. Multi-Layer Environmental & AI Caching

1. **SHA-256 Bounded AI Guidance LRU Cache (`lib/server/ai-cache.ts`)**:
   - Keys non-demo, consented AI contexts using a 16-character SHA-256 digest (`hashGuidanceContext`).
   - Serves identical household + environmental queries directly from memory within a **5-minute TTL** without hitting Google Gemini rate limits or incurring LLM round-trip latency.
   - Enforces `MAX_CACHE_ENTRIES = 100` with true LRU eviction on `Map` reads/writes to cap server memory usage.
2. **Next.js ISR & Edge CDN Caching**:
   - Upstream Open-Meteo fetches in [`lib/environment.ts`](lib/environment.ts) use `next: { revalidate: 300 }` (5 minutes).
   - `GET /api/environment` responds with `Cache-Control: public, s-maxage=180, stale-while-revalidate=300`.
3. **Concurrent Data Ingestion & Visibility-Aware Polling**:
   - [`getEnvironment`](lib/environment.ts) requests Air Quality and Weather endpoints concurrently via `Promise.allSettled`.
   - [`useEnvironment`](app/hooks/useEnvironment.ts) polls every 5 minutes only while `enabled` and `!document.hidden`, refreshing immediately upon tab return if stale (`>= 5 min`), and aborts pending fetches cleanly on unmount or location change.

---

## 3. Render & Memory Discipline

- **Memoized Leaf & Card Components**: `MetricCard`, `NumberField`, `SelectField`, and `ChecklistGroup` are wrapped in `React.memo`.
- **`useMemo` Derived State**: [`Dashboard.tsx`](app/features/Dashboard.tsx) memoizes pollutant lists, meteorology cards, winter inversion risk flags, chart series slices, and AQI band lookups so switching between History and Forecast views does not recompute static telemetry cards.
- **Self-Hosted Subset Fonts**: [`app/styles/base.css`](app/styles/base.css) serves local WOFF2 Latin font subsets (`manrope-latin.woff2`, `fraunces-italic-latin.woff2`) with `font-display: swap`, avoiding external Google Font blocking round-trips.
- **Lightweight SVG Gauge**: The circular AQI arc gauge in `AqiGaugeCard` uses pure CSS `conic-gradient` + radial mask instead of an additional gauge charting dependency.
