# AIRWISE AI

**Breathe smarter. Live healthier.**

AIRWISE AI is a family air-quality and sustainability assistant for **Hack2Skill Challenge 6**. It helps households plan around urban pollution and winter smog, manage common indoor pollution sources, and estimate the greenhouse gas impact of daily choices.

## What you can do

- Read current outdoor air quality, pollutant estimates, weather, past hourly model estimates, and a forecast.
- Ask a household-specific question or generate a routine based on available AQI, weather, equipment, schedules, budget, and transport preferences.
- Work through an indoor air checklist and set a visible filter-maintenance date.
- Compare commute options, log household and community challenges, and estimate monthly travel or electricity emissions savings.
- Set an AQI alert threshold and see current or forecast conditions that reach it.
- Select **Explore the demo** to open a New Delhi sample with simulated data, a family profile, a starter conversation, a generated routine, and sample impact actions.

The dashboard keeps environmental facts separate from recommendations. An optional generative provider personalizes the explanation. The same deterministic rules support the routine, indoor lab, and assistant fallback.

## Architecture

```mermaid
flowchart TD
  Browser["Next.js workspace"] --> Profile["Browser-local profile and checklists"]
  Browser --> Demo["Simulated demo and local rules"]
  Browser --> Env["GET /api/environment"]
  Browser --> Location["GET /api/locations"]
  Browser --> Chat["POST /api/assistant"]
  Env --> OpenMeteo["Open-Meteo air quality and weather"]
  Location --> Geocoder["Open-Meteo geocoding"]
  Chat --> OpenMeteo
  Chat --> Rules["Deterministic recommendation rules"]
  Chat --> LLM["Optional server-side Gemini or OpenAI-compatible provider"]
```

The application uses Next.js App Router, strict TypeScript, React, Tailwind CSS, Lucide, Recharts, and Zod. Vitest exercises environmental parsing, validation, and rules. Playwright tests the workspace in desktop and mobile Chromium.

## Environmental data and recommendations

| Source | Role |
| --- | --- |
| [Open-Meteo Air Quality](https://open-meteo.com/en/docs/air-quality-api) | Model-estimated pollutant concentrations and source-provided US AQI. Open-Meteo draws on Copernicus Atmosphere Monitoring Service data. |
| [Open-Meteo Weather](https://open-meteo.com/en/docs) | Model-based weather data with its own valid timestamp. |
| [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | City lookup. |
| [AirNow US AQI basics](https://www.airnow.gov/aqi/aqi-basics/) | US AQI severity categories. |
| [WHO ambient air pollution fact sheet](https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health) | Worldwide statistics in the landing page. |

The dashboard uses the provider’s US AQI and displays unavailable values as gaps. It does not reconstruct AQI from instantaneous concentrations. The provider’s modeled data is distinct from monitoring station readings, official CPCB data, and the Indian National AQI. Pollutant values are shown in µg/m³, weather in °C, percent and km/h, and valid times in the location’s timezone.

Rules evaluate AQI categories, household composition, preferences, and thunderstorm indicators. An upcoming lower-AQI hour is a cue to reassess conditions. Ventilation decisions also need indoor context and safe weather. Filtration advice accounts for household equipment and budget. Estimates for travel use adjustable distance and trip counts with illustrative factors per passenger-kilometre. Electricity uses an illustrative grid factor. These estimates do not measure changes in local particulate levels.

## Local setup

Use Node.js 22 or later.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The demo and rules-based assistant work without an AI key. For optional AI wording, copy `.env.example` to `.env.local` and configure the following server-only values.

| Variable | Description |
| --- | --- |
| `AI_PROVIDER` | `gemini` or `openai`. |
| `AI_API_KEY` | Key for the selected provider. |
| `AI_MODEL` | Model identifier supported by your account and endpoint. |
| `AI_BASE_URL` | Optional OpenAI-compatible API base URL, including its version path where required. Defaults to `https://api.openai.com/v1`. |

In the assistant, enable the consent checkbox to share the question, recent conversation, and household context with the configured provider. Provider output is labeled AI-generated. Demo, credential failures, provider failures, and common health-related prompts use rules-based guidance. City/device coordinates are sent to Open-Meteo for live lookups. The profile and progress settings use browser storage, and conversation history stays in memory for the session.

## Testing

```bash
npm run lint
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
```

Playwright starts the production app on port 3100. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use an existing system Chromium installation. Provider tests use simulated responses. The project has no challenge-supplied ground-truth benchmark for scientific or AI accuracy.

## Deploy on Vercel

1. Import [NateshKannaR/AirQuality](https://github.com/NateshKannaR/AirQuality) in Vercel and select `main` as the production branch.
2. Keep the root directory at the repository root, choose the Next.js preset, and select Node.js 22 or later.
3. Use the default install and build settings. Add the optional environment variables above under **Settings → Environment Variables** for the environments you intend to use.
4. Deploy and open the assigned Vercel URL. Test **Explore the demo**, then exit demo and check city lookup and current conditions. If AI is configured, enable the assistant consent checkbox and verify an AI-generated response.
5. If deploying a public AI-backed instance, set a provider spend limit and configure deployment-level request throttling for `POST /api/assistant` before enabling the key. The application itself does not enforce shared quotas across instances.

`next.config.ts` attaches frame, MIME, referrer, and permissions headers. Keys are only read by the server. Geolocation requires HTTPS in deployment or localhost for development.

## Screenshots

[Landing page](docs/screenshots/landing.jpg) · [Demo dashboard](docs/screenshots/dashboard.jpg)

## Safety, limitations, and future work

The app provides environmental planning guidance. Consult a qualified clinician for health concerns, and follow local emergency services and official advisories for urgent situations. Indoor air is unmeasured. Forecasts have uncertainty, model grid cells can miss localized conditions, and generated wording can be inaccurate.

The demo works without upstream APIs once the page is loaded. It has no installed offline service worker. Alerts are evaluated in the open workspace, and community activity is local to the browser. Travel times are estimates rather than routed trips. Future work could add verified local station feeds, route-aware mobility, official weather alerts, opt-in shared community reporting, and real-world recommendation evaluation.
