# AIRWISE AI — Breathe Smarter. Live Healthier.

[![Hack2Skill Challenge 6](https://img.shields.io/badge/Hack2Skill-Challenge%206-emerald?style=for-the-badge)](https://hack2skill.com)
[![Next.js 16](https://img.shields.io/badge/Next.js-16.4.6-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-5.9.3%20Strict-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.17-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-2.5%20Flash-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev)
[![Open-Meteo CAMS](https://img.shields.io/badge/Open--Meteo-Copernicus%20CAMS-orange?style=for-the-badge)](https://open-meteo.com)
[![Tests Passed](https://img.shields.io/badge/Tests-39%2F39%20Unit%20%7C%2012%2F12%20E2E-success?style=for-the-badge)](https://vitest.dev)
[![Accessibility](https://img.shields.io/badge/WCAG-2.1%20AA%20Compliant-purple?style=for-the-badge)](https://www.w3.org/WAI/standards-guidelines/wcag/)

> **AIRWISE AI** is a production-ready, scientifically responsible GenAI environmental health and climate action platform built for **Hack2Skill Challenge 6** (Winter Smog and Urban Air Pollution).
> Live Deployment: [https://airqualityai.vercel.app/](https://airqualityai.vercel.app/)

---

## Table of Contents

1. [Mission & Problem Statement](#mission--problem-statement)
2. [Hack2Skill Challenge 6 Evaluation Alignment](#hack2skill-challenge-6-evaluation-alignment)
3. [System Architecture](#system-architecture)
4. [Complete 11 Modules Overview](#complete-11-modules-overview)
5. [Environmental Science & Mathematical Models](#environmental-science--mathematical-models)
6. [AI Engineering & Safety Architecture](#ai-engineering--safety-architecture)
7. [Security & Privacy Engineering](#security--privacy-engineering)
8. [Accessibility (WCAG 2.1 AA)](#accessibility-wcag-21-aa)
9. [Automated Testing & Verification](#automated-testing--verification)
10. [Local Development & Setup](#local-development--setup)
11. [Vercel Deployment Guide](#vercel-deployment-guide)
12. [Scientific Disclaimers & Limitations](#scientific-disclaimers--limitations)

---

## Mission & Problem Statement

Urban air pollution—specifically seasonal severe winter smog—affects over 1 billion residents across major global metropolitan centers (e.g., Indo-Gangetic Plain, Northern China, Central Valley). Winter smog is intensified by **nocturnal radiation temperature inversions**, trapped stagnant air layers, biomass burning, and vehicular emissions.

Most weather and AQI applications merely display an abstract numerical number without actionable, personalized context. Families with asthmatic children, pregnant mothers, or elderly grandparents face critical daily questions:
- *When is it scientifically safe to ventilate our home without pulling in toxic particulate matter?*
- *Should my child participate in morning school sports today?*
- *Is cycling to work healthy or hazardous when the AQI is 160?*
- *How much CADR air purifier capacity is truly needed for our bedroom volume?*
- *What tangible greenhouse gas and PM emission reductions do our daily choices make?*

**AIRWISE AI** solves this by unifying **Copernicus Atmosphere Monitoring Service (CAMS)** models, diurnal atmospheric physics, **AHAM AC-1** indoor air science, **DEFRA/IPCC** carbon factors, and server-side **Google Gemini 2.5 Flash** reasoning into an intuitive, zero-fabrication personal environmental health assistant.

---

## Hack2Skill Challenge 6 Evaluation Alignment

| Evaluation Criterion | Implementation Highlights |
| :--- | :--- |
| **1. Code Quality** | Next.js 16 App Router, strict TypeScript (`noImplicitAny`, strict null checks), modular functional architecture (`lib/domain.ts`, `lib/advice.ts`, `lib/impact.ts`, `lib/provider.ts`), zero lint warnings (`npm run lint`), Zod schema validation across all inputs/outputs. |
| **2. Security** | Server-side API key containment (Gemini keys never touch the client), sliding-window token-bucket rate limiting (30 req/min/IP), strict max payload caps (32 KB), prompt-injection sanitization, hardened HTTP response headers (CSP, HSTS, X-Frame-Options DENY, Permissions-Policy). |
| **3. Efficiency** | Turbopack compilation under 2s, zero client bloat, edge caching headers (`s-maxage=600, stale-while-revalidate=1200`), memoized calculations, responsive Recharts rendering, repository footprint strictly under 1 MB. |
| **4. Testing** | 39 Vitest unit and integration tests covering domain calculations, diurnal cycles, AI fallback, CADR sizing, and API routes; 12 Playwright E2E tests validating desktop and mobile Chromium user journeys; 100% test pass rate. |
| **5. Accessibility** | WCAG 2.1 AA compliant color contrast (> 4.5:1 ratio), full keyboard navigable tab systems, screen-reader data table alternatives for charts, ARIA labels, live alert regions, and `@media (prefers-reduced-motion)` support. |
| **6. Problem Statement** | Deep winter smog domain modeling: diurnal thermal inversion detection, AHAM CADR room purification formulas, active commute health-risk inversion at high AQI, and transparent separation of global CO₂e vs. local PM2.5 impacts. |

---

## System Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Layer (Next.js 16 / React)"]
        UI["AIRWISE Workspace (Desktop & Mobile)"]
        State["LocalStorage (Family Profile & Checklist State)"]
        A11y["Accessible ARIA & Data Table Fallbacks"]
    end

    subgraph Server ["Next.js Server-Side API Layer"]
        RateLimit["Token-Bucket Rate Limiter (30 req/min/IP)"]
        ZodVal["Zod Schema Validation & Input Sanitization"]
        EnvAPI["/api/environment"]
        LocAPI["/api/locations"]
        AssistAPI["/api/assistant"]
    end

    subgraph ScientificCore ["Deterministic Scientific & Environmental Engine"]
        Domain["lib/domain.ts (Diurnal Physics & Inversion Risk)"]
        Advice["lib/advice.ts (Diurnal Routine & CADR Calculation)"]
        Impact["lib/impact.ts (DEFRA/IPCC Carbon & Equivalencies)"]
        Fallback["Deterministic Rules-Based Fallback Engine"]
    end

    subgraph ExternalServices ["Authoritative External APIs"]
        Gemini["Google Gemini 2.5 Flash API (Server-Side)"]
        OpenMeteoAQ["Open-Meteo Air Quality (Copernicus CAMS)"]
        OpenMeteoWeather["Open-Meteo Weather (ECMWF / GFS)"]
        OpenMeteoGeo["Open-Meteo Geocoding"]
    end

    UI <--> State
    UI -->|JSON Request| RateLimit
    RateLimit --> ZodVal
    ZodVal --> EnvAPI & LocAPI & AssistAPI

    EnvAPI -->|Model Forecast| OpenMeteoAQ & OpenMeteoWeather
    LocAPI -->|Coordinates Lookup| OpenMeteoGeo
    AssistAPI -->|Context + Guardrails| Gemini
    AssistAPI -.->|Missing Key or Upstream Failure| Fallback

    EnvAPI & AssistAPI --> ScientificCore
```

---

## Complete 11 Modules Overview

### 1. Premium Landing Page
- Sophisticated environmental SaaS aesthetic using emerald `#059669`, forest green `#064e3b`, and subtle atmospheric slates.
- Dynamic Hero with instant city search and geolocation detection.
- **WHO Global Air Pollution Statistics Band** referencing official World Health Organization 2021 fact sheets (e.g., 99% of global population breathing air exceeding guideline limits; 6.7M premature deaths annually).
- 4-Pillar feature breakdown with interactive live status indicator.

### 2. Intelligent Air Quality Dashboard
- Custom SVG radial **US AQI Gauge** with color-coded severity tiers (0–50 Good, 51–100 Moderate, 101–150 Sensitive, 151–200 Unhealthy, 201–300 Very Unhealthy, 301+ Hazardous).
- 6-Pollutant Grid: PM2.5, PM10, Ozone ($O_3$), Nitrogen Dioxide ($NO_2$), Carbon Monoxide ($CO$), and Sulphur Dioxide ($SO_2$) with direct WHO Guideline comparison badges.
- 24-Hour historical and forecast trend area chart with an accessible one-click table toggle for screen-reader users.
- Live weather context: Temperature (°C), Relative Humidity (%), and Wind Speed (km/h) with exact valid timestamps and timezone awareness.

### 3. Gemini AI Family Assistant
- Multi-turn conversational interface powered server-side by Google Gemini (`gemini-2.5-flash`).
- Strict system prompt guardrails: non-diagnostic medical boundaries, explicit uncertainty communication, and immediate emergency referral when severe symptoms are reported.
- **Dual Mode Operation**: Seamless, automated fallback to deterministic environmental rule sets whenever an API key is absent or upstream rate limits occur.
- One-click copy-to-clipboard, quick scenario starter prompts, and explicit source attribution (`AI-generated` vs. `Rules-based`).

### 4. Personalized Family Profile
- Complete household parameter modeling: location, household size, vulnerable members (infants, elderly, asthma/respiratory conditions, pregnancy, pets).
- Housing and equipment configuration: housing type, mechanical ventilation status, HEPA air purifier availability, clean-air room setup, and monthly budget tiers.
- Commute parameters: daily one-way commute distance and default transportation mode.
- One-click **Scenario Presets**: New Delhi Winter Smog (Severe Inversion), Mumbai Coastal (Moderate Humidity), and Lahore Industrial (Unhealthy Inversion).

### 5. Personalized Daily Routine
- Diurnal time-slotted daily plan (**Morning, Midday, Evening, Night**) reflecting boundary-layer physics.
- Explains **What to do**, **When to do it**, **Why it works**, and **Expected Health Benefit**.
- Identifies the verified midday ventilation window (11:00 AM – 3:00 PM) when ground heating disperses trapped smog.
- Native printable schedule view via standard browser print dialog (`@media print` stylesheet).

### 6. Indoor Air Quality Lab
- **AHAM AC-1 Clean Air Delivery Rate (CADR) Calculator**: Uses the standard 2/3 room volume rule:
  $$\text{Target CADR (CFM)} = \frac{\text{Room Area (sq ft)} \times \text{Ceiling Height (ft)} \times 5 \text{ ACH}}{60}$$
- Scientific natural ventilation advisor checking outdoor AQI and rain/wind conditions.
- 6-Point interactive indoor pollution mitigation checklist (kitchen exhaust, wet-dusting, entrance mats, VOC avoidance, incense restriction, furnace filters) with local persistence.
- Visible filter maintenance countdown tracker with automated replacement alerts.

### 7. Low-Emission Mobility Planner
- Multimodal journey evaluation: Walking, Cycling, Electric Transit (Metro/Bus), Electric Car (EV), Carpooling, and Solo Gasoline Vehicle.
- Calculates estimated round-trip travel times and carbon emissions (kg $CO_2e$) based on DEFRA factors.
- **Crucial Active Transport Inversion Warning**: When outdoor AQI exceeds 150, AIRWISE AI warns users that high-ventilation cycling or walking along vehicular corridors increases deep alveolar lung deposition of toxic ultrafine particulates, recommending enclosed transit with filtered ventilation despite zero vehicle emissions.

### 8. Community Impact Center
- Smog mitigation protocols aligned with the **Graded Response Action Plan (GRAP)**.
- Trackable community sustainability challenges: *Clean Air Commuter*, *Indoor Air Champion*, *Filter Caretaker*, and *Zero Idling Neighborhood*.
- Transparent collective impact metrics showing cumulative community actions and carbon reductions.
- Explicit scientific disclaimer: *Individual household actions create measurable personal exposure reductions and regional carbon offsets, but do not instantaneously alter city-wide atmospheric boundary layer AQI.*

### 9. Air Quality Alert Center
- User-configurable US AQI threshold slider (50–300 AQI).
- Real-time condition evaluation flagging whenever current or forecast conditions exceed the chosen threshold.
- Meteorological anomaly warnings: **Winter Thermal Inversion Risk** (low surface temperatures combined with calm wind speeds $< 8\text{ km/h}$) and convective thunderstorm/rain indicators.
- Web Notifications API integration with user consent management.

### 10. Environmental Impact Calculator
- Rigorous carbon accounting using DEFRA 2023 passenger transport factors and national grid electricity factors ($0.4\text{ kg } CO_2e/\text{kWh}$).
- Baseline vs. sustainable alternative comparison with interactive monthly trip adjustments.
- **EPA Greenhouse Gas Equivalencies**:
  - Tree seedlings grown for 10 years ($\approx 0.06\text{ kg } CO_2/\text{month}$)
  - Gasoline passenger vehicle kilometers avoided ($\approx 0.192\text{ kg } CO_2/\text{km}$)
  - Smartphones charged ($\approx 0.00822\text{ kg } CO_2/\text{charge}$)
- Transparent scientific distinction between global climate greenhouse gases ($CO_2e$) and localized criteria air pollutants ($PM_{2.5}, NO_x$).

### 11. Professional User Experience & Design
- Fully responsive across desktop, tablet, and mobile viewport widths.
- Slide-over mobile drawer navigation with high-contrast accessibility tags.
- Loading skeletons, empty states, error retry banners, and zero-layout-shift UI.
- Comprehensive keyboard navigation support (`Tab`, `Shift+Tab`, `Enter`, `Space`).

---

## Environmental Science & Mathematical Models

### 1. Diurnal Winter Smog Dynamics
During continental winter months, nighttime radiative cooling creates a shallow surface temperature inversion (thermal inversion layer). Emitted particulates ($PM_{2.5}$, black carbon) remain trapped in the breathing zone until solar irradiance warms the surface, expanding the planetary boundary layer height between 11:00 AM and 3:00 PM. AIRWISE AI's scheduling engine codifies this atmospheric reality into everyday household schedules.

### 2. WHO 2021 Global Air Quality Guidelines Reference
| Pollutant | Averaging Time | WHO 2021 Guideline | Interim Target 1 |
| :--- | :--- | :--- | :--- |
| **$PM_{2.5}$** | 24-Hour Mean | $15\ \mu\text{g/m}^3$ | $75\ \mu\text{g/m}^3$ |
| **$PM_{10}$** | 24-Hour Mean | $45\ \mu\text{g/m}^3$ | $150\ \mu\text{g/m}^3$ |
| **$NO_2$** | 24-Hour Mean | $25\ \mu\text{g/m}^3$ | $120\ \mu\text{g/m}^3$ |
| **$O_3$** | 8-Hour Peak | $100\ \mu\text{g/m}^3$ | $240\ \mu\text{g/m}^3$ |
| **$CO$** | 24-Hour Mean | $4{,}000\ \mu\text{g/m}^3$ | $7{,}000\ \mu\text{g/m}^3$ |
| **$SO_2$** | 24-Hour Mean | $40\ \mu\text{g/m}^3$ | $125\ \mu\text{g/m}^3$ |

### 3. Transportation Emission Factors (DEFRA 2023)
$$\text{Trip Emissions } (\text{kg } CO_2e) = \text{One-Way Distance (km)} \times 2 \times \text{Emission Factor}$$
- Solo Gasoline Car: $0.192\text{ kg } CO_2e/\text{passenger-km}$
- Carpool (Shared): $0.096\text{ kg } CO_2e/\text{passenger-km}$
- Electric Vehicle (EV): $0.053\text{ kg } CO_2e/\text{passenger-km}$
- Public Transit (Metro/Electric Bus): $0.028\text{ kg } CO_2e/\text{passenger-km}$
- Active Commute (Walking/Bicycle): $0.000\text{ kg } CO_2e/\text{passenger-km}$

---

## AI Engineering & Safety Architecture

### Server-Side Gemini Integration
AIRWISE AI interfaces with Google's Gemini API via secure server-side route handlers (`/api/assistant`). The client application never has access to API tokens.

```typescript
// Server-side Gemini initialization with model fallback
const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.AI_API_KEY;
const model = process.env.GEMINI_MODEL || process.env.AI_MODEL || "gemini-2.5-flash";
```

### Safety & Medical Non-Diagnostic Guardrails
1. **No Medical Diagnoses or Prescriptions**: The AI assistant is forbidden by strict system prompt constraints from providing medical diagnoses, altering prescriptions, or promising complete protection from airborne toxins.
2. **Emergency Escalation**: Detection of acute respiratory distress, severe chest pain, or cyanosis triggers immediate redirection to local emergency services.
3. **Transparent Uncertainty**: The assistant explicitly communicates model confidence, distinguishes measured facts from forecasts, and cites underlying assumptions.
4. **Deterministic Rules-Based Fallback**: When an API key is not configured, rate limits are reached, or network partitions occur, the application automatically invokes `buildDeterministicAdvice()`, ensuring uninterrupted service for all users.

---

## Security & Privacy Engineering

- **Zero Client Credential Leakage**: Secrets are loaded strictly on the server (`process.env`).
- **Sliding-Window Token-Bucket Rate Limiter**: Implemented in `lib/rateLimit.ts` to defend `/api/assistant`, `/api/environment`, and `/api/locations` against denial-of-service (30 requests per minute per IP address).
- **Zod Schema Validation**: All incoming requests and upstream API responses are validated against strict Zod schemas (`assistantRequestSchema`, `environmentQuerySchema`, `locationQuerySchema`).
- **Hardened HTTP Response Headers**: Configured in `next.config.ts`:
  - `Content-Security-Policy`: Disallows unauthorized frame injection.
  - `X-Frame-Options: DENY`: Defends against clickjacking attacks.
  - `X-Content-Type-Options: nosniff`: Prevents MIME-sniffing exploits.
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`
- **Privacy-First Data Architecture**: Household profiles, custom thresholds, and checklist progress are stored locally in the user's browser via `localStorage`. No personal telemetry is transmitted to external servers.

---

## Accessibility (WCAG 2.1 AA)

- **Color Contrast**: All text and visual elements meet or exceed WCAG 2.1 AA contrast requirements ($> 4.5:1$ for normal body text, $> 3:1$ for large titles and UI controls).
- **Keyboard Operability**: Full interactive tab navigation through custom buttons with clear focus rings (`focus-visible:ring-2 focus-visible:ring-emerald-500`).
- **Screen Reader Support**: Complex Recharts visualizations include an accessible HTML table toggle (`View hourly values`) rendering time, AQI, and pollutant columns with semantic `<th>` and `<td>` elements.
- **ARIA Live Regions**: Dynamic state announcements for assistant streaming, alert triggers, and profile save confirmations.
- **Reduced Motion**: Respects user operating system preferences for `@media (prefers-reduced-motion: reduce)`.

---

## Automated Testing & Verification

AIRWISE AI enforces a multi-tiered automated testing regimen:

```bash
# 1. Static code analysis and linting (0 errors, 0 warnings)
npm run lint

# 2. Vitest unit and integration test suite (39/39 passing)
npm test

# 3. Next.js Turbopack production compilation
npm run build

# 4. Playwright End-to-End browser test suite (12/12 passing)
npm run test:e2e
```

### Test Coverage Summary
- **Unit & Integration Tests (39 Tests)**:
  - Environmental API parsing and missing data imputation (`tests/airwise.test.ts`)
  - US AQI conversion and WHO threshold evaluation
  - AHAM AC-1 CADR purifier sizing formulas
  - Diurnal thermal inversion and ventilation advisory rules
  - DEFRA travel carbon factors and EPA GHG equivalencies
  - Server-side rate limiter token consumption and refill windows
  - Deterministic assistant fallback behavior under network failures
- **End-to-End Tests (12 Tests across Desktop and Mobile Chromium)**:
  - Demo mode initialization with New Delhi sample data
  - Accessible hourly data table toggle
  - Family profile editing, sensitivity tags, and scenario presets
  - Multi-turn AI assistant conversation and daily routine generation
  - Indoor Air Lab checklist state persistence across navigation
  - Mobility planner carbon calculations and active commute warning

---

## Local Development & Setup

### Prerequisites
- Node.js 22.0.0 or higher
- npm 10.0.0 or higher
- Google Chrome or Chromium (for Playwright E2E testing)

### Installation

```bash
# 1. Clone repository
git clone https://github.com/NateshKannaR/AirQuality.git
cd AirQuality

# 2. Install dependencies
npm ci

# 3. Configure environment variables (optional for local AI)
cp .env.example .env.local

# 4. Start Next.js development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables Reference

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Optional | *None* | Google Gemini API key. Enables GenAI responses. |
| `GEMINI_MODEL` | Optional | `gemini-2.5-flash` | Gemini model identifier. |
| `AI_PROVIDER` | Optional | `gemini` | AI provider choice (`gemini` or `openai`). |
| `AI_API_KEY` | Optional | *None* | Alternative provider API key. |
| `AI_MODEL` | Optional | `gemini-2.5-flash` | Alternative model identifier. |

> *Note: If no API key is provided, AIRWISE AI seamlessly operates using its deterministic scientific rules engine.*

---

## Vercel Deployment Guide

AIRWISE AI is optimized for zero-configuration deployment on **Vercel**:

1. Log in to [Vercel](https://vercel.com) and click **Add New → Project**.
2. Import the repository: `https://github.com/NateshKannaR/AirQuality`.
3. Select Framework Preset: **Next.js**.
4. Root Directory: `./` (Repository root).
5. Add Environment Variables under **Settings → Environment Variables**:
   - `GEMINI_API_KEY`: Your Google Gemini API Key.
   - `GEMINI_MODEL`: `gemini-2.5-flash` (Optional).
6. Click **Deploy**. Vercel will execute `npm run build` and publish the production bundle to your assigned domain (e.g., `https://airqualityai.vercel.app/`).

---

## Scientific Disclaimers & Limitations

1. **Environmental Planning vs. Medical Advice**: AIRWISE AI provides environmental exposure risk reduction and household lifestyle planning guidance. It is not a certified medical device and does not diagnose, treat, cure, or prevent any respiratory or cardiovascular illness. Users with severe symptoms must seek professional medical care.
2. **Modeled vs. Ground Station Data**: Outdoor air quality metrics are derived from Open-Meteo's gridded assimilation models (Copernicus Atmosphere Monitoring Service) and may differ from localized microclimates or specific physical monitoring stations (e.g., central pollution control board monitors).
3. **Unmeasured Indoor Air**: Unless equipped with dedicated hardware sensors, indoor air metrics are calculated estimates based on building characteristics, outdoor infiltration, and AHAM CADR formulas.
4. **Carbon Offsets vs. Local Particulates**: Greenhouse gas emission reductions ($CO_2e$) benefit global atmospheric stability, while local criteria air pollutant ($PM_{2.5}, PM_{10}$) reductions directly benefit neighborhood respiratory health. AIRWISE AI keeps these metrics scientifically distinct.

---

*Developed with scientific rigor for Hack2Skill Challenge 6.*
