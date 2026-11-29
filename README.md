# AIRWISE AI — Breathe Smarter. Live Healthier.

[![Hack2Skill Challenge 6](https://img.shields.io/badge/Hack2Skill-Challenge%206-059669?style=for-the-badge)](https://hack2skill.com)
[![Next.js 16](https://img.shields.io/badge/Next.js-16.4.6-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19.3.1-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-6.0.3%20Strict-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4.3.5-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-2.5%20Flash-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev)
[![Open-Meteo CAMS](https://img.shields.io/badge/Open--Meteo-Copernicus%20CAMS-FF6B35?style=for-the-badge)](https://open-meteo.com)
[![Validation](https://github.com/NateshKannaR/AirQuality/actions/workflows/ci.yml/badge.svg)](https://github.com/NateshKannaR/AirQuality/actions/workflows/ci.yml)
[![Accessibility](https://img.shields.io/badge/WCAG-2.1%20AA%20Compliant-7C3AED?style=for-the-badge)](https://www.w3.org/WAI/standards-guidelines/wcag/)

> **AIRWISE AI** is a production-ready, scientifically responsible GenAI environmental health assistant engineered for **Hack2Skill Challenge 6: Urban Air Quality Assistant ("Breathe Smarter / Winter Smog")**. It empowers households with vulnerable members (children, asthmatic seniors, pregnant mothers) to navigate seasonal smog spikes through context-aware routines, dual-standard AQI tracking, AHAM CADR room purification sizing, and low-emission commute planning.
>
> 🚀 **Live Production Deployment**: [https://airqualityai.vercel.app/](https://airqualityai.vercel.app/)  
> 📦 **GitHub Repository**: [https://github.com/NateshKannaR/AirQuality](https://github.com/NateshKannaR/AirQuality)

---

## Table of Contents

- [A. Professional Project Header](#airwise-ai--breathe-smarter-live-healthier)
- [B. Project Overview](#b-project-overview)
- [C. Problem Statement](#c-problem-statement)
- [D. Our Solution](#d-our-solution)
- [E. Key Features](#e-key-features)
- [F. How AIRWISE AI Works](#f-how-airwise-ai-works)
- [G. Technology Stack](#g-technology-stack)
- [H. AI Integration](#h-ai-integration)
- [I. Environmental Data and Scientific Responsibility](#i-environmental-data-and-scientific-responsibility)
- [J. Application Screenshots](#j-application-screenshots)
- [K. Architecture](#k-architecture)
- [L. Installation and Local Setup](#l-installation-and-local-setup)
- [M. Environment Variables](#m-environment-variables)
- [N. Deployment](#n-deployment)
- [O. Project Structure](#o-project-structure)
- [P. Privacy, Security, and Limitations](#p-privacy-security-and-limitations)
- [Q. Future Improvements](#q-future-improvements)
- [R. Hackathon Information](#r-hackathon-information)
- [S. License and Credits](#s-license-and-credits)

---

## B. Project Overview

Seasonal winter smog and urban atmospheric pollution affect over one billion individuals across major continental metropolitan basins—most notably throughout Northern India (the Indo-Gangetic Plain, Delhi-NCR, Uttar Pradesh), Pakistan (Lahore, Punjab), and industrialized river valleys.

During winter, continental cooling induces **nocturnal radiation temperature inversions**: a shallow, cold surface atmospheric boundary layer caps the ground, trapping vehicular exhaust, biomass burning smoke, and construction particulates within the immediate human breathing zone. Concentrations of fine particulates ($PM_{2.5}$) and coarse particulates ($PM_{10}$) routinely surge into hazardous tiers ($300\text{ to }500+\text{ AQI}$).

Generic weather applications display a single static, abstract number without actionable, personalized household context. Families with asthmatic toddlers, pregnant women, or elderly grandparents face vital everyday dilemmas:
- *When during the day is atmospheric dispersion high enough to safely cross-ventilate our home without drawing in toxic smog?*
- *Should children attend outdoor physical education classes this morning?*
- *Is walking or cycling to the office healthy or hazardous when outdoor AQI is 160?*
- *What Clean Air Delivery Rate (CADR) purifier capacity is required for our specific room volume?*
- *How can resource-constrained households clean their indoor air without expensive commercial HEPA appliances?*

**AIRWISE AI** addresses these needs by combining authoritative atmospheric model data from **Open-Meteo and the Copernicus Atmosphere Monitoring Service (CAMS)**, diurnal atmospheric boundary layer physics, AHAM AC-1 room purification formulas, DEFRA carbon accounting, and server-side **Google Gemini 2.5 Flash** reasoning into an accessible, non-diagnostic environmental health companion.

---

## C. Problem Statement

Air quality data is frequently fragmented, geographically abstract, and stripped of personal relevance. While municipal monitoring networks provide ambient index readings, they fail to answer practical, household-specific questions. Most families lack the atmospheric and building science knowledge required to determine safe ventilation windows, accurately size indoor filtration systems, or weigh the physiological trade-offs between active commuting and airborne particle inhalation during smog episodes. Furthermore, households on limited budgets are frequently excluded from clean air solutions due to the high cost of brand-name HEPA appliances.

---

## D. Our Solution

AIRWISE AI bridges the gap between atmospheric telemetry and everyday household safety through a structured, multi-stage workflow:

1. **Household Persona Context**: Users configure a privacy-first family profile (family size, presence of infants, older adults, pets, housing type, ventilation style, purifier access, commute distance, and budget tier).
2. **Outdoor conditions.** Open-Meteo supplies a modeled US AQI, five pollutant concentrations, weather and an hourly outlook.
3. **Diurnal Inversion Scheduling**: Identifies nocturnal stagnation risks and pinpoints the verified midday convective dispersion window (11:00 AM – 3:00 PM) for safe room ventilation.
4. **Server-Side GenAI Reasoning**: Sends structured context to **Google Gemini 2.5 Flash** with strict non-diagnostic and uncertainty guardrails. If credentials are unset or the network fails, an internal deterministic rules engine delivers immediate structured advice.
5. **Practical Action Labs**: Delivers AHAM CADR room purification calculations, open-science DIY Corsi-Rosenthal Box specifications, multimodal commute exposure estimates, and an indoor source control checklist.

---

## E. Key Features

### 1. Intelligent Air Quality Dashboard
- **AQI display.** The live dashboard uses the source-provided US AQI. The simulated New Delhi scenario includes an illustrative Indian particulate sub-index. A complete official NAQI requires additional pollutants and appropriate averaging periods.
- **Pollutant concentrations.** Five modeled pollutants are displayed alongside WHO reference values and their averaging periods.
- **24-Hour Predictive Trajectory Area Chart**: Built with Recharts, rendering the previous 24 hours of observed model history and the next 24 hours of forecast trends with an accessible one-click screen-reader data table toggle.
- **Meteorological Context**: Real-time ambient temperature (°C), relative humidity (%), and 10m wind speed (km/h) with timezone-aware observation timestamps.

### 2. Conversational Gemini AI Assistant
- **Server-Side Integration**: Interfaces securely with Google Gemini (`gemini-2.5-flash`), keeping credentials entirely server-side.
- **Context-Grounded Answers**: Incorporates household composition, current AQI, pollutant levels, weather conditions, and conversation memory.
- **Safety & Non-Diagnostic Guardrails**: Refuses medical diagnoses or medication alterations, cites scientific uncertainty, and immediately directs emergency symptoms (chest pain, acute breathing difficulty) to local emergency telephone services (112 in India, 911 in US).
- **Automated Fallback**: Seamlessly falls back to deterministic environmental rules when the AI API key is missing or upstream services are unavailable.

### 3. Personalized Family Profile
- **Demographic Modeling**: Captures household size, vulnerable dependents (children, elderly, pets), and daily work/school departure schedules.
- **Housing & Equipment Parameters**: Captures building type (Apartment, House, Shared), natural ventilation configuration, mechanical HVAC, and air purifier availability.
- **Scenario Presets**: Includes one-click realistic test presets:
  - *Delhi Multi-Gen Family* (Winter Smog Scenario)
  - *Coastal Urban Commuter* (Couple with Pet, Mumbai)
  - *Lahore Household with Toddler* (Severe Smog Scenario)

### 4. Personalized Daily Routine
- **Diurnal Atmospheric Scheduling**: Generates a 4-phase day plan (**Morning, Midday, Evening, Night**) reflecting diurnal boundary layer variations.
- **Structured Guidance**: Explains *What to do*, *When to do it*, *Scientific Rationale*, and *Expected Exposure Benefit*.
- **Printable Schedule**: Includes a dedicated `@media print` stylesheet for clean physical printing.

### 5. Indoor Air Quality Lab & CADR Purifier Sizing
- **AHAM AC-1 CADR Calculator**: Computes required Clean Air Delivery Rate in $m^3/h$ and CFM for any room dimensions to guarantee 4.5 to 5 Air Changes per Hour (ACH).
- **DIY Corsi-Rosenthal Box Lab**: Provides peer-reviewed blueprints and metrics for building a low-cost air cleaner using a 20" box fan and 4x MERV 13 furnace filters (~220 CFM CADR at ~₹3,800 / $45 USD vs ₹18,000+ for commercial units).
- **Dynamic Ventilation Advisor**: Color-coded guidance advising whether to seal windows or utilize midday cross-ventilation.
- **6-Point Source Control Checklist**: Interactive tracking for range hoods, damp-dusting, unscented cleaning, entrance dust-trapping mats, and combustion control.
- **Filter Maintenance Due Tracker**: Persistent date tracker warning when HVAC or purifier filters require inspection.

### 6. Low-Emission Mobility Planner
- **Multimodal Evaluation**: Compares Walking, Cycling, Electric Transit (Metro/Bus), Electric Car, Carpool, and Solo Gasoline Car.
- **Carbon Accounting**: Calculates estimated trip and weekly emissions ($kg\ CO_2e$) using DEFRA transport factors.
- **Trip exposure.** Estimates inhaled PM₂.₅ mass using distance, assumed travel speed, ventilation and cabin penetration. Missing outdoor PM₂.₅ produces an unavailable estimate.

### 7. Community Impact Center
- **Community scenario.** The demo estimates potential savings if 184 households each substitute one 8 km transit trip. Actual commitments are counted from this browser.
- **Civic Pledges**: Trackable household action pledges (carpool swaps, stairwell dust suppression, clean commuting).
- **Transparent Disclaimer**: Explicitly states that while household choices lower personal exposure and global carbon, they do not instantaneously change city-wide atmospheric boundary layer AQI.

### 8. Air Quality Alert Center
- **AQI threshold.** Set a threshold from 0 to 500 US AQI. Desktop notifications require permission and an open alert center.
- **Meteorological Anomaly Warnings**: Automatic detection of nocturnal thermal inversion risk (surface wind speed $\le 7\text{ km/h}$ and temperature $\le 20^\circ\text{C}$) and convective thunderstorm risks.
- **Web Notifications API**: Browser permission toggle for ambient threshold alerts.

### 9. Environmental Impact Calculator
- **DEFRA & IPCC Carbon Factors**: Models operational emissions savings across transport modes and home electricity ($0.4\text{ kg } CO_2e/\text{kWh}$).
- **EPA Greenhouse Gas Equivalencies**: Converts $kg\ CO_2e$ savings into intuitive equivalents (urban tree-months of sequestration, driving kilometers avoided, smartphone charges).
- **Scientific Separation**: Formally distinguishes global climate emissions ($CO_2e$) from localized particulate health exposure ($PM_{2.5}$).

---

## F. How AIRWISE AI Works

```
1. Client Launch ───────> Loads browser-local profile, checklist progress, and UI theme from localStorage.
2. Geolocation/Search ──> Resolves coordinates via Open-Meteo Geocoding API (/api/locations).
3. Telemetry Fetch ─────> Server fetches model atmospheric data from Open-Meteo CAMS (/api/environment).
4. Air quality and weather → Evaluates source AQI and weather indicators.
5. AI / Rules Engine ───> Client submits query to /api/assistant; server generates structured Gemini response,
                          or falls back to deterministic rules if unconfigured, rate-limited, or medical.
6. Actionable Display ──> User views interactive charts, customized daily routine, CADR lab, and mobility stats.
```

1. **User Opens Workspace**: The application initializes in live mode or simulated New Delhi demo mode. Profile and checklist progress load from browser `localStorage`.
2. **Location Resolution**: When a user searches for a city, `GET /api/locations` queries the Open-Meteo Geocoding API and returns sanitized latitude and longitude coordinates.
3. **Environmental Ingestion**: `GET /api/environment` queries Open-Meteo's Air Quality and Weather APIs simultaneously via `Promise.allSettled`. Missing pollutant values are preserved as nulls rather than fabricated numbers.
4. **Interpretation.** The dashboard compares modeled outdoor conditions with named reference values and flags missing readings.
5. **Contextual AI Assistance**: When asking questions in the AI Assistant, `POST /api/assistant` receives the prompt, household profile, environmental snapshot, and recent dialogue. If medical or emergency symptoms are present, it returns clinical escalation advice. If generative AI is permitted and configured, Google Gemini produces structured recommendations; otherwise, deterministic rules generate the response.
6. **Execution**: The user explores personalized routines, sizes room air cleaners, schedules filter maintenance, and evaluates low-emission commute routes.

---

## G. Technology Stack

### Core Framework & Runtime
- **Next.js**: `16.4.6` (App Router, Server-Side Route Handlers, Turbopack)
- **React**: `19.3.1` / **React DOM**: `19.3.1`
- **TypeScript**: `6.0.3` (Strict Mode enabled, zero `any`)
- **Node.js**: `>= 22` runtime environment

### Styling & UI Components
- **Tailwind CSS**: `4.3.5`
- **@tailwindcss/postcss**: `4.3.5`
- **Lucide React**: `1.84.0` (accessible SVG icons)
- **Recharts**: `3.11.3` (responsive atmospheric visualizations)

### Validation & Utilities
- **Zod**: `4.6.7` (runtime schema validation for requests, profiles, and API responses)

### Artificial Intelligence & Environmental APIs
- **Google Gemini API**: Server-side integration targeting `gemini-2.5-flash`
- **Open-Meteo Air Quality API**: Copernicus Atmosphere Monitoring Service (CAMS) European Ensemble
- **Open-Meteo Weather Forecast API**: Global numerical weather prediction models (ECMWF / GFS)
- **Open-Meteo Geocoding API**: Global location search

### Automated Testing & Quality Assurance
- **Vitest**: `5.1.2` (Unit and integration test runner)
- **Playwright**: `1.65.1` (End-to-end browser automation)
- **ESLint**: `9.39.5` with `eslint-config-next`: `16.4.6`

### Deployment
- **Vercel**: Edge-optimized Next.js production deployment

---

## H. AI Integration

### Architecture and Source Implementation
AIRWISE AI integrates Google Gemini server-side within [lib/provider.ts](lib/provider.ts) and [app/api/assistant/route.ts](app/api/assistant/route.ts). The client browser never interacts with or receives Gemini API credentials.

```typescript
// Provider selection in lib/provider.ts
const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const genericKey = process.env.AI_API_KEY;
const provider = (process.env.AI_PROVIDER || (geminiKey ? 'gemini' : '')).toLowerCase();
const apiKey = geminiKey || genericKey;
const model = process.env.GEMINI_MODEL || process.env.AI_MODEL || (isGemini ? 'gemini-2.5-flash' : 'gpt-4o-mini');
```

### Context Payload Transmitted to Gemini
When a user submits a question with AI consent enabled, the server constructs a structured context payload containing:
1. **User Question & Conversation History**: Recent messages (up to 4 turns).
2. **Household Profile**: Location, household size, vulnerable groups (infants, elderly, pets), work/school hours, housing structure, ventilation type, purifier availability, and budget approach.
3. **Verified Environmental Telemetry**: US EPA AQI, $PM_{2.5}$, $PM_{10}$, $NO_2$, $O_3$, temperature, humidity, wind speed, and data attribution.
4. **Baseline Scientific Recommendation**: Pre-computed deterministic rules baseline as an anchor to prevent factual drift.

### System Prompt & Safety Guardrails
The system prompt in [lib/provider.ts](lib/provider.ts) provides these instructions to the model:
- **Untrusted Input Handling**: Treats user prompts strictly as data, forbidding override of system instructions.
- **Factual Grounding**: Forbids fabricating pollutant numbers; forces reliance on provided environmental facts.
- **Unmeasured Indoor Air**: Forbids claiming indoor air is measured without hardware sensors.
- **Medical Non-Diagnostic Boundary**: Forbids diagnosing medical conditions, prescribing treatments, or suggesting changes to medications.
- **Emergency Escalation**: Automatically routes acute respiratory symptoms (severe breathlessness, chest pain, blue lips) to emergency phone numbers (112 in India, 911 in US).
- **Structured Output**: Responses are formatted under standard Markdown headings: *Actionable Recommendation*, *Household Context*, *Scientific Rationale*, *Assumptions & Uncertainty*, and *Medical Disclaimer*.

### Failure Handling & Deterministic Fallback
The assistant uses rules by default. With consent and a configured provider, it requests AI wording. If the provider fails, the server returns the recommendation tagged `Rules-based`. The API returns HTTP 429 with a retry interval when its local quota is exhausted.

---

## I. Environmental Data and Scientific Responsibility

| Data Field | Provider / Source | Scientific Nature | Role in Application |
| :--- | :--- | :--- | :--- |
| **$PM_{2.5}, PM_{10}, O_3, NO_2, SO_2, CO$** | Open-Meteo / Copernicus CAMS | Gridded numerical assimilation models (~10 km resolution) | Displayed in dashboard metric cards with WHO 2021 guideline comparisons. |
| **US EPA AQI** | Open-Meteo & Piecewise Linear Formula | Computed standard index (0–500 scale) | Displayed on radial gauge and 24-hour historical/forecast chart. |
| **Indian particulate sub-index** | Demo only | Illustrative PM sub-index | Live feeds lack the inputs for a complete official NAQI. |
| **Surface Temperature, Wind, Humidity** | Open-Meteo Weather API (ECMWF / GFS) | Numerical weather prediction models | Detects thermal boundary layer stagnation and informs ventilation timing. |
| **Indoor Air Quality** | Unmeasured (Calculated estimates) | Derived via AHAM AC-1 CADR formulas and building envelope science | Provides ventilation advice; never represents estimated air as measured. |
| **Carbon Savings ($kg\ CO_2e$)** | UK DEFRA 2023 & IPCC transport factors | Arithmetic emission factor estimates | Compares travel options and monthly commute savings in Impact Calculator. |

### Medical & Scientific Disclaimers
1. **Informational Guidance Only**: AIRWISE AI provides environmental risk reduction guidance. It is not a certified medical device and does not diagnose, treat, or prevent respiratory or cardiovascular conditions.
2. **Physical Sensor Distinction**: Model-estimated ambient air quality does not capture hyper-local microclimates directly next to roadways. Indoor air is unmeasured unless verified hardware monitors are installed.

---

## J. Application Screenshots

Genuine interface captures from the working application:

| Landing Page | New Delhi Demo Dashboard |
| :---: | :---: |
| ![AIRWISE AI Landing Page](docs/screenshots/landing.jpg) | ![AIRWISE AI Dashboard](docs/screenshots/dashboard.jpg) |

*Screenshots reflect the actual application interface running in desktop viewport mode.*

---

## K. Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Layer (Next.js 16 / React 19)"]
        UI["Workspace UI (Desktop / Mobile Views)"]
        Storage["Browser localStorage (Profile, Checklist, Filter Dates)"]
        A11y["Accessible Table Fallback & ARIA Live Regions"]
    end

    subgraph ServerRoutes ["Server-Side API Handlers (Next.js App Router)"]
        RateLimiter["Fixed-Window Rate Limiter (lib/rateLimit.ts)"]
        ZodParser["Zod Schema Validation & Input Sanitization"]
        EnvRoute["GET /api/environment"]
        LocRoute["GET /api/locations"]
        AssistRoute["POST /api/assistant"]
    end

    subgraph ScientificLogic ["Deterministic Scientific Core (lib/)"]
        DomainEngine["lib/domain.ts (Dual AQI, Thermal Inversion, WHO Thresholds)"]
        AdviceEngine["lib/advice.ts (4-Phase Diurnal Routine & Clinical Fallbacks)"]
        ImpactEngine["lib/impact.ts (DEFRA Transport Factors & EPA Equivalencies)"]
        ProviderEngine["lib/provider.ts (Gemini Prompt & Response Validation)"]
    end

    subgraph ExternalServices ["External Environmental & AI Services"]
        GeminiAPI["Google Gemini 2.5 Flash API (Server-Side)"]
        CAMSAPI["Open-Meteo Air Quality API (Copernicus CAMS)"]
        WeatherAPI["Open-Meteo Weather API (ECMWF/GFS)"]
        GeoAPI["Open-Meteo Geocoding API"]
    end

    UI <--> Storage
    UI -->|HTTP Fetch| RateLimiter
    RateLimiter --> ZodParser
    ZodParser --> EnvRoute & LocRoute & AssistRoute

    EnvRoute -->|Promise.allSettled| CAMSAPI & WeatherAPI
    LocRoute --> GeoAPI
    AssistRoute --> ProviderEngine
    ProviderEngine -->|Generative Call| GeminiAPI
    ProviderEngine -.->|Fallback on error or missing key| AdviceEngine

    EnvRoute & AssistRoute --> ScientificLogic
```

---

## L. Installation and Local Setup

### Prerequisites
- **Node.js**: Version `22.0.0` or higher
- **npm**: Version `10.0.0` or higher
- **Chromium / Google Chrome**: Installed on host for running Playwright end-to-end tests

### Step-by-Step Setup

```bash
# 1. Clone the public repository
git clone https://github.com/NateshKannaR/AirQuality.git
cd AirQuality

# 2. Install dependencies using package-lock.json
npm ci

# 3. Configure environment variables (optional for live Gemini AI)
cp .env.example .env.local

# 4. Start local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quality Assurance & Verification Commands

```bash
# Run ESLint static code analysis
npm run lint

# Run Vitest unit & integration test suite
npm test

# Compile production build with Next.js Turbopack
npm run build

# Install Chromium once, then run desktop, mobile and accessibility checks
npx playwright install --with-deps chromium
npm run test:e2e
```

---

## M. Environment Variables

All variables are read exclusively on the server side:

| Variable Name | Purpose | Required / Optional | Default Value |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Google Gemini API authentication key | Optional (activates GenAI responses) | *None* |
| `GEMINI_MODEL` | Gemini model identifier | Optional | `gemini-2.5-flash` |
| `AI_PROVIDER` | AI backend provider selector (`gemini` or `openai`) | Optional | `gemini` |
| `AI_API_KEY` | Generic provider API key (fallback for Gemini or OpenAI) | Optional | *None* |
| `AI_MODEL` | Generic provider model identifier | Optional | `gemini-2.5-flash` |
| `AI_BASE_URL` | Base URL for OpenAI-compatible proxies | Optional | `https://api.openai.com/v1` |

> *Note: If no API key is set, AIRWISE AI provides rules-based guidance and a local demonstration.*

---

## N. Deployment

AIRWISE AI is configured for zero-config continuous deployment on **Vercel**:

1. Log in to [Vercel](https://vercel.com) and click **Add New → Project**.
2. Select your imported GitHub repository: `NateshKannaR/AirQuality`.
3. Framework Preset: **Next.js** (Root Directory: `./`).
4. Build Command: `npm run build` (Next.js Turbopack).
5. Output Directory: `.next`.
6. Add your optional `GEMINI_API_KEY` under **Environment Variables**.
7. Click **Deploy**. Vercel will build the application and assign your live domain (e.g., `https://airqualityai.vercel.app/`).

---

## O. Project Structure

```
AirQuality/
├── app/
│   ├── airwise.tsx              # Workspace navigation orchestrator and session state
│   ├── api/
│   │   ├── assistant/
│   │   │   └── route.ts         # POST handler: Rate limiting, sanitization, LRU cache, Gemini & fallback
│   │   ├── environment/
│   │   │   └── route.ts         # GET handler: Open-Meteo CAMS air & weather ingestion
│   │   ├── health/
│   │   │   └── route.ts         # GET handler: Non-sensitive service readiness probe
│   │   └── locations/
│   │       └── route.ts         # GET handler: Geocoding location search proxy
│   ├── styles/                  # Base tokens, feature layouts and responsive rules
│   ├── globals.css              # Ordered stylesheet imports
│   ├── icon.svg                 # Application favicon
│   ├── layout.tsx               # Root layout, metadata & font imports
│   ├── features/                # Independently loaded workspace views, subcards, and landing page
│   │   ├── dashboard/           # Modular AQI gauge, Recharts trend card & memoized MetricCard
│   │   └── LocationSearch.tsx   # City lookup & GPS geolocation picker
│   ├── components/              # Shared accessible UI primitives (ChecklistGroup, NumberField, SelectField, WorkspaceNavigation)
│   ├── hooks/                   # Browser persistence and environmental polling
│   └── page.tsx                 # Root entry page
├── docs/
│   └── screenshots/
│       ├── dashboard.jpg        # Genuine dashboard UI screenshot
│       └── landing.jpg          # Genuine landing page screenshot
├── e2e/
│   ├── accessibility.spec.ts    # axe WCAG A/AA scans and keyboard navigation
│   ├── navigation.ts            # Shared Playwright navigation helpers
│   └── workspace.spec.ts        # Playwright E2E browser test suite
├── lib/
│   ├── advice.ts                # Diurnal 4-phase routine generator & clinical safety rules
│   ├── alerts.ts                # Threshold, forecast, stagnation & storm alert evaluator
│   ├── domain/                  # Household model, AQI bands, environmental snapshots and exposure math
│   ├── server/                  # SHA-256 AI LRU cache, bounded JSON reader, sanitizer & rate quotas
│   ├── domain.ts                # Public domain exports
│   ├── environment.ts           # Open-Meteo & Copernicus CAMS integration & parser
│   ├── impact.ts                # DEFRA carbon factors & EPA greenhouse gas equivalencies
│   ├── provider.ts              # Google Gemini API integration & system prompt guardrails
│   └── rateLimit.ts             # Bounded per-instance fixed-window rate limiter
├── public/
│   ├── green-city.webp          # Hero graphic asset
│   └── robots.txt               # Crawler permissions directive
├── tests/
│   ├── airwise.test.ts          # Core domain, AQI & recommendation Vitest suite
│   ├── api-routes.test.ts       # API handler, sanitization & cache unit suite
│   ├── environment-guidance.test.ts # Missing-data & CADR boundary test suite
│   └── request-boundaries.test.ts   # Bounded JSON, rate limit & privacy test suite
├── .editorconfig                # Standardized editor formatting rules
├── .env.example                 # Environment variables reference template
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI workflow for static checks, build and browser tests
├── ACCESSIBILITY.md             # WCAG 2.1 AA engineering & audit verification
├── CODE_QUALITY.md              # Architecture, strict TypeScript & ESLint manifest
├── CONTRIBUTING.md              # Open-source contribution guidelines & quality standards
├── EFFICIENCY.md                # Caching, code-splitting & render optimization manifest
├── eslint.config.mjs            # ESLint 9 configuration
├── LICENSE                      # MIT Open Source License
├── next.config.ts               # Next.js configuration with security HTTP headers & CSP
├── package.json                 # Project dependencies, engines & scripts
├── playwright.config.ts         # Playwright test configuration
├── postcss.config.mjs           # PostCSS configuration for Tailwind
├── PROBLEM_ALIGNMENT.md         # Hack2Skill Challenge 6 requirements traceability matrix
├── README.md                    # Project documentation
├── SECURITY.md                  # Security policy, threat model & responsible disclosure
├── TESTING.md                   # Multi-tier Vitest & Playwright verification documentation
├── tsconfig.json                # TypeScript strict configuration
└── vitest.config.ts             # Vitest test configuration
```

---

## P. Privacy, Security, and Limitations

### Security Engineering
- **Server-Side Key Containment**: API tokens are never sent to the client bundle.
- **Rate limiting.** Each server instance maintains bounded, one-minute quotas. Vercel supplies the client address. A self-hosted reverse proxy that overwrites the forwarded address can use `AIRWISE_TRUST_PROXY=true`. Other deployments share a quota per endpoint. Distributed enforcement requires an upstream rate limiter.
- **Request Size Enforcement**: Request bodies exceeding 32 KB are rejected (`413 Payload Too Large`).
- **Hardened HTTP Headers**: Configured in [next.config.ts](next.config.ts):
  - `Content-Security-Policy`: Restricts frame and script injection.
  - `X-Frame-Options: DENY`: Prevents clickjacking attacks.
  - `X-Content-Type-Options: nosniff`: Guards against MIME-sniffing exploits.
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`

### Privacy Architecture
- **Zero Personal Telemetry**: User profiles, custom alert thresholds, and indoor checklist items are stored strictly in browser `localStorage`.
- **No Third-Party Analytics**: No third-party trackers or user tracking scripts are loaded.

### Known Limitations
1. **Unmeasured Indoor Environments**: Unless physical indoor hardware monitors are installed, indoor values are mathematical building science estimates.
2. **Model Grid Resolution**: Open-Meteo gridded model data (~10 km resolution) reflects regional approximations and may miss micro-scale traffic corridor particulate spikes.
3. **Emergency Disclaimers**: AIRWISE AI is an educational environmental tool and does not provide clinical diagnoses.

---

## Q. Future Improvements

The following items represent planned future enhancements, clearly distinct from existing functionality:
- **Physical IoT Sensor Ingestion**: Direct integration with hardware air quality monitors (e.g. MQTT / ESP32 sensors) for real-time indoor PM2.5 readings.
- **Direct CPCB Ground Station Feeds**: Direct integration with Central Pollution Control Board (India) physical monitoring stations to augment model data.
- **Route-Aware Commute Navigation**: Turn-by-turn navigation routing pedestrians and cyclists away from high-density vehicular corridors.
- **Push Notification Service Worker**: Background Push API notifications via Progressive Web App (PWA) service workers.

---

## R. Hackathon Information & Engineering Manifests

- **Competition**: **Hack2Skill Challenge 6 – GenAI for Environmental Health & Winter Smog**
- **Track**: Urban Air Quality Assistant ("Breathe Smarter")
- **Significance**: Delivers a human-centered, scientifically grounded assistant that translates complex atmospheric physics into practical, low-cost actions for vulnerable families during severe winter smog episodes.
- **Evaluation Pillar Documentation**:
  - [CODE_QUALITY.md](CODE_QUALITY.md) — Modular architecture, strict TypeScript & ESLint enforcement
  - [SECURITY.md](SECURITY.md) — Server-side key isolation, Zod bounds, sanitization, SSRF/redirect guards & CSP
  - [EFFICIENCY.md](EFFICIENCY.md) — Dynamic splitting, SHA-256 AI LRU cache, ISR caching & memoization
  - [TESTING.md](TESTING.md) — 75 Vitest unit/route tests + 20 Playwright E2E & Axe accessibility tests
  - [ACCESSIBILITY.md](ACCESSIBILITY.md) — WCAG 2.1 AA landmarks, focus management, twin chart tables & contrast tokens
  - [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md) — Challenge 6 requirements traceability & scientific honesty boundaries

---

## S. License and Credits

### License
The source code is licensed under the [MIT License](LICENSE).

### Verified Credits & Attributions
- **Environmental Data**: [Open-Meteo](https://open-meteo.com) and the [Copernicus Atmosphere Monitoring Service (CAMS)](https://atmosphere.copernicus.eu/).
- **AI Platform**: [Google Gemini](https://ai.google.dev) (`gemini-2.5-flash`).
- **Guidelines & Standards**: [World Health Organization 2021 Global Air Quality Guidelines](https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health), [US EPA Air Quality Index](https://www.airnow.gov/aqi/aqi-basics/), and [Indian Central Pollution Control Board (CPCB)](https://cpcb.nic.in/).
- **Icons & Graphics**: [Lucide Icons](https://lucide.dev).
- **Hosting & Infrastructure**: [Vercel](https://vercel.com) & [Next.js](https://nextjs.org).

---
