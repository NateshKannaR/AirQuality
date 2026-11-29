# Problem Statement Alignment & Traceability — AIRWISE AI

> **Competition:** Hack2Skill Challenge 6 — Urban Air Quality Assistant ("Breathe Smarter / Winter Smog")  
> **Repository:** [NateshKannaR/AirQuality](https://github.com/NateshKannaR/AirQuality)  
> **Live Deployment:** [https://airqualityai.vercel.app/](https://airqualityai.vercel.app/)

---

## 1. Target Vertical & Persona Logic

AIRWISE AI addresses the **Urban Air Quality Assistant ("Breathe Smarter")** vertical for families navigating severe winter smog and urban particulate pollution. Households with children, older adults, pets, or respiratory sensitivities receive lower sensitivity thresholds (`AQI > 100` vs `AQI > 150`), age- and schedule-aware routine timing, non-diagnostic medical escalation rules, and low/no-cost indoor mitigation steps calibrated to budget and housing architecture.

---

## 2. Requirements Traceability Matrix

| Capability Area | Challenge Need | Implemented Module(s) | Verification |
| :--- | :--- | :--- | :--- |
| **Live & Forecast Air Telemetry** | Track PM2.5, PM10, NO2, O3, CO, weather & 24h forecast with clear AQI standards & missing-data honesty | [`lib/environment.ts`](lib/environment.ts), [`lib/domain/aqi.ts`](lib/domain/aqi.ts), [`app/features/Dashboard.tsx`](app/features/Dashboard.tsx) | `tests/airwise.test.ts`, `e2e/workspace.spec.ts` |
| **Dual AQI Benchmarking** | Display US EPA AQI alongside India CPCB particulate sub-index comparison in demo mode | [`lib/domain/aqi.ts`](lib/domain/aqi.ts) (`calculateUsAqi`, `calculateIndiaNaqi`) | `tests/airwise.test.ts`, `tests/environment-guidance.test.ts` |
| **Winter Thermal Inversion Alerting** | Identify stagnant cool atmospheric conditions (`wind <= 7 km/h`, `temp <= 20°C`) trapping ground smog | [`lib/domain/environment.ts`](lib/domain/environment.ts) (`isWinterInversionRisk`), [`lib/alerts.ts`](lib/alerts.ts) | `tests/airwise.test.ts`, `tests/environment-guidance.test.ts` |
| **Personalized Family Profile** | Location search / GPS + household demographics, commute, housing, ventilation & purifier status | [`app/features/Household.tsx`](app/features/Household.tsx), [`app/features/LocationSearch.tsx`](app/features/LocationSearch.tsx), [`lib/domain/profile.ts`](lib/domain/profile.ts) | `tests/airwise.test.ts`, `e2e/workspace.spec.ts` |
| **GenAI Family Assistant & Safety Rules** | Server-side Gemini guidance with strict clinical/emergency fallback (`112` / `911`) & consent gating | [`app/api/assistant/route.ts`](app/api/assistant/route.ts), [`lib/provider.ts`](lib/provider.ts), [`lib/advice.ts`](lib/advice.ts) | `tests/request-boundaries.test.ts`, `e2e/workspace.spec.ts` |
| **Diurnal 4-Phase Daily Routine** | Printable morning/midday/evening/night action plan synced to school/work hours and lowest forecast hour | [`lib/advice.ts`](lib/advice.ts) (`recommendations`), [`app/features/Routine.tsx`](app/features/Routine.tsx) | `tests/airwise.test.ts`, `e2e/workspace.spec.ts` |
| **Indoor Air Lab & DIY Purifier Sizing** | Dynamic window ventilation rules, source checklist, AHAM AC-1 room CADR sizing & Corsi-Rosenthal Box ACH/cost | [`lib/domain/exposure.ts`](lib/domain/exposure.ts) (`calculateRoomCadr`, `calculateCorsiRosenthalBox`), [`app/features/Indoor.tsx`](app/features/Indoor.tsx) | `tests/environment-guidance.test.ts`, `e2e/workspace.spec.ts` |
| **Mobility & Inhaled Dose Planner** | Compare commute CO2e, travel time, and quantitative minute-ventilation PM2.5 lung dose across 7 modes | [`lib/domain/exposure.ts`](lib/domain/exposure.ts) (`calculateMinuteVentilationDose`), [`app/features/Mobility.tsx`](app/features/Mobility.tsx) | `tests/airwise.test.ts`, `tests/environment-guidance.test.ts` |
| **Community Action & Emission Impact** | Collective clean-air commitments & IPCC/DEFRA monthly GHG calculator with EPA real-world equivalencies | [`lib/impact.ts`](lib/impact.ts), [`app/features/Community.tsx`](app/features/Community.tsx), [`app/features/Impact.tsx`](app/features/Impact.tsx) | `tests/airwise.test.ts`, `e2e/workspace.spec.ts` |

---

## 3. Scientific Boundaries & Honesty

- **Unmeasured Indoor Air**: The UI and AI system prompt explicitly state that indoor air is unmeasured unless physical sensors are provided externally; indoor steps are guidance and building-science sizing estimates.
- **Modeled vs. Simulated Data**: Live data clearly cites *Open-Meteo model estimates* (Copernicus CAMS), demo exploration explicitly labels *Simulated New Delhi demo data*, and API failures display *Unavailable* without fabricating readings.
- **Non-Diagnostic Scope**: Medical questions and acute respiratory symptoms are immediately routed away from generative text to deterministic care-plan and emergency-services advice.
