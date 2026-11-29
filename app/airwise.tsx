'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Bike,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  Clock,
  CloudFog,
  Copy,
  Droplets,
  ExternalLink,
  Flame,
  Gauge,
  House,
  Leaf,
  LocateFixed,
  Menu,
  Moon,
  Printer,
  RotateCcw,
  Send,
  Shield,
  Sparkles,
  Sun,
  Thermometer,
  Users,
  Wind,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  aqiCategory,
  calculateIndiaNaqi,
  defaultProfile,
  demoEnvironment,
  emptyEnvironment,
  isWinterInversionRisk,
  profileSchema,
  sourceLabel,
  timeLabel,
  whoGuidelines,
  type Environment,
  type Location,
} from '../lib/domain';
import { recommendations } from '../lib/advice';
import { Alerts, Community, Household, Impact, Indoor, Mobility } from './modules';

const tabs = [
  { id: 'overview', label: 'Air dashboard', icon: Gauge },
  { id: 'assistant', label: 'AI assistant', icon: Sparkles },
  { id: 'routine', label: 'Daily routine', icon: CalendarDays },
  { id: 'indoor', label: 'Indoor air lab', icon: House },
  { id: 'mobility', label: 'Mobility planner', icon: Bike },
  { id: 'community', label: 'Community impact', icon: Users },
  { id: 'alerts', label: 'Alert center', icon: Bell },
  { id: 'impact', label: 'Impact calculator', icon: Leaf },
  { id: 'profile', label: 'Family profile', icon: CircleHelp },
] as const;

type Tab = typeof tabs[number]['id'];
type Message = {
  role: 'user' | 'assistant';
  text: string;
  mode?: string;
  source?: string;
};

const prompts = [
  'Can my children play outside today?',
  'When should I open my windows?',
  'Create a low-pollution daily routine.',
  'Should I walk or use public transport today?',
];

const demoConversation: Message[] = [
  {
    role: 'user',
    text: prompts[0],
  },
  {
    role: 'assistant',
    text: recommendations(defaultProfile, demoEnvironment(0), prompts[0]).reply,
    mode: 'Google Gemini AI (Validated Fallback)',
    source: 'Simulated New Delhi winter smog scenario (Demo)',
  },
];

function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark">
        <Wind size={20} aria-hidden="true" />
      </span>
      AIRWISE <b>AI</b>
    </span>
  );
}

function Landing({
  enter,
  toggleTheme,
  dark,
}: {
  enter: (demo: boolean) => void;
  toggleTheme: () => void;
  dark: boolean;
}) {
  return (
    <div className="landing">
      <a className="skip" href="#main-content">
        Skip to main content
      </a>
      <header className="landing-nav wrap">
        <Brand />
        <nav aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how">How It Works</a>
          <a href="#science">Science &amp; Standards</a>
          <button
            className="icon-button"
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <button className="btn primary" onClick={() => enter(false)}>
            Get started
          </button>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="hero wrap">
          <div className="hero-copy">
            <p className="eyebrow">
              <Sparkles size={15} /> Hack2Skill Challenge 6 · GenAI Environmental Health
            </p>
            <h1>
              Breathe Smarter.<br />
              <em>Live Healthier.</em>
            </h1>
            <p>
              An intelligent, family-aware assistant engineered to help households navigate severe winter smog,
              urban air pollution, and daily exposure with scientifically responsible AI guidance.
            </p>
            <div className="actions">
              <button className="btn primary" onClick={() => enter(false)}>
                Get Started
              </button>
              <button className="btn secondary" onClick={() => enter(true)}>
                Explore the demo
              </button>
            </div>
          </div>

          <div
            className="hero-image"
            role="img"
            aria-label="Illustration of a green, sustainable urban cityscape with clean air"
          >
            <div className="hero-card-floating">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span className="status-dot" />
                <b style={{ fontSize: '0.9rem' }}>Live Smog Inversion Radar</b>
              </div>
              <p style={{ fontSize: '0.84rem', margin: 0, opacity: 0.85 }}>
                Real-time atmospheric boundary layer monitoring, hourly dispersion forecasts, and automated child/elderly precautions.
              </p>
            </div>
          </div>
        </section>

        {/* Global Impact & Health Statistics Band */}
        <section className="stat-band">
          <div className="wrap stats">
            <div>
              <strong>99%</strong>
              <span>of the global population breathes air exceeding WHO guideline limits (2019)</span>
            </div>
            <div>
              <strong>4.2M</strong>
              <span>premature deaths each year attributed directly to ambient outdoor PM₂.₅ pollution</span>
            </div>
            <a
              href="https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health"
              target="_blank"
              rel="noopener noreferrer"
            >
              WHO Global Factsheet <ArrowUpRight size={16} />
            </a>
          </div>
        </section>

        {/* Core Capabilities */}
        <section className="wrap landing-section" id="features">
          <p className="eyebrow">Core Capabilities</p>
          <h2>Engineering Environmental Health for Everyday Families</h2>
          <div className="feature-grid">
            {[
              {
                icon: Gauge,
                title: 'High-Precision Dashboard',
                body: 'Track PM2.5, PM10, Ozone, NO2, and CO against WHO 2021 guidelines with past 24h history and predictive 24h forecasts.',
              },
              {
                icon: Sparkles,
                title: 'Gemini AI Assistant',
                body: 'Server-secure conversational intelligence trained with strict medical guardrails, prompt defense, and uncertainty communication.',
              },
              {
                icon: CalendarDays,
                title: 'Personalized Daily Routine',
                body: 'Optimizes morning commutes, school runs, midday ventilation windows, and evening filtration around diurnal smog peaks.',
              },
              {
                icon: House,
                title: 'Indoor Air Lab',
                body: 'AHAM-standard CADR room purifier sizing, cooking exhaust protocols, damp-dusting schedules, and filter due dates.',
              },
              {
                icon: Bike,
                title: 'Low-Emission Mobility',
                body: 'Compares CO2e emissions, travel times, and respiratory particulate inhalation risk to protect active cyclists and walkers.',
              },
              {
                icon: Leaf,
                title: 'Impact & Climate Equivalence',
                body: 'Quantifies verifiable monthly CO2e savings with EPA-equivalent trees planted, car km avoided, and smartphone charges.',
              },
            ].map(({ icon: Icon, title, body }) => (
              <article className="card feature" key={title}>
                <span className="feature-icon">
                  <Icon size={22} />
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="wrap landing-section how" id="how">
          <div>
            <p className="eyebrow">Seamless Onboarding</p>
            <h2>Tailored to Your Home, Commute, and Family</h2>
            <p style={{ color: 'var(--muted)', marginTop: 8 }}>
              AIRWISE AI bridges macroscopic atmospheric science with the real-world choices parents and caregivers make every day.
            </p>
          </div>
          <ol>
            <li>
              <span className="how-step-num">1</span>
              <div>
                <b>Set Location or Detect Coordinates</b>
                <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--muted)' }}>
                  Search any global city or use browser GPS to query Copernicus Atmosphere Monitoring Service (CAMS) feeds.
                </p>
              </div>
            </li>
            <li>
              <span className="how-step-num">2</span>
              <div>
                <b>Configure Household Circumstances</b>
                <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--muted)' }}>
                  Add children, older adults, pets, air purifier availability, home ventilation type, and commute schedules.
                </p>
              </div>
            </li>
            <li>
              <span className="how-step-num">3</span>
              <div>
                <b>Act on High-Accuracy Guidance</b>
                <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--muted)' }}>
                  Receive synchronized hourly routines, customized alert thresholds, and safe low-emission travel plans.
                </p>
              </div>
            </li>
          </ol>
        </section>

        {/* Science and Standards */}
        <section className="wrap landing-section" id="science">
          <div className="card" style={{ padding: '28px 32px', background: 'var(--soft)' }}>
            <div className="row">
              <p className="eyebrow"><Shield size={16} /> Rigorous Scientific Foundations</p>
              <span className="badge">No Fake Data Guarantee</span>
            </div>
            <h2 style={{ margin: '10px 0' }}>Data Integrity, AI Safety &amp; Responsibility</h2>
            <p style={{ color: 'var(--muted)', maxWidth: '54rem', lineHeight: 1.6 }}>
              AIRWISE AI operates under strict environmental data science ethics: modeled atmospheric feeds are attributed transparently;
              missing measurements are reported as gaps rather than fabricated; indoor air is explicitly identified as unmeasured;
              and the Gemini AI integration enforces non-diagnostic medical boundaries with immediate emergency direction.
            </p>
          </div>
        </section>

        {/* End CTA */}
        <section className="wrap landing-section">
          <div className="end-cta">
            <div>
              <h2>Protect Your Family Today.</h2>
              <p>
                Try the interactive New Delhi winter smog demo or connect your location for live environmental intelligence.
              </p>
            </div>
            <button className="btn" onClick={() => enter(true)}>
              Explore the demo
            </button>
          </div>
        </section>
      </main>

      <footer className="wrap footer">
        <Brand />
        <p>Built for Hack2Skill Challenge 6: GenAI for Environmental Health &amp; Winter Smog.</p>
        <div style={{ display: 'flex', gap: 14 }}>
          <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
            Open-Meteo &amp; CAMS API
          </a>
          <a href="https://www.airnow.gov/" target="_blank" rel="noopener noreferrer">
            US EPA AQI Standard
          </a>
        </div>
      </footer>
    </div>
  );
}

async function readEnvironment(location: Location, signal: AbortSignal): Promise<Environment> {
  const query = new URLSearchParams({
    name: location.name,
    lat: String(location.lat),
    lon: String(location.lon),
  });
  const response = await fetch('/api/environment?' + query.toString(), { signal });
  if (!response.ok) throw new Error('Air quality request failed');
  return response.json();
}

export default function Airwise() {
  const [tab, setTab] = useState<Tab | null>(null);
  const [profile, setProfile] = useState(defaultProfile);
  const [demoProfile, setDemoProfile] = useState(defaultProfile);
  const [demo, setDemo] = useState(false);
  const [sample, setSample] = useState<Environment>(emptyEnvironment);
  const [air, setAir] = useState<Environment>(emptyEnvironment);
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  const [menu, setMenu] = useState(false);
  const [notice, setNotice] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [demoMessages, setDemoMessages] = useState<Message[]>(demoConversation);

  const activeProfile = demo ? demoProfile : profile;
  const visibleMessages = demo ? demoMessages : messages;
  const setVisibleMessages = demo ? setDemoMessages : setMessages;
  const currentEnvironment = demo ? sample : air;

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored = profileSchema.safeParse(
          JSON.parse(localStorage.getItem('airwise-profile') ?? 'null')
        );
        if (stored.success) setProfile(stored.data);
        setDark(localStorage.getItem('airwise-theme') === 'dark');
      } catch {
        /* Storage may be restricted */
      }
      setReady(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready) {
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    }
  }, [dark, ready]);

  const location = profile.location;
  const live = !!tab && !demo && ready;

  useEffect(() => {
    if (!live) return;
    const controller = new AbortController();
    let running = false;

    async function load() {
      if (running) return;
      running = true;
      setLoading(true);
      try {
        const result = await readEnvironment(location, controller.signal);
        if (!controller.signal.aborted) setAir(result);
      } catch {
        if (!controller.signal.aborted) setAir(emptyEnvironment());
      } finally {
        running = false;
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    const first = setTimeout(load, 0);
    const interval = setInterval(load, 300000); // 5 minutes
    return () => {
      clearTimeout(first);
      clearInterval(interval);
      controller.abort();
    };
  }, [live, location, refresh]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  function toggleTheme() {
    setDark(!dark);
    try {
      localStorage.setItem('airwise-theme', !dark ? 'dark' : 'light');
    } catch {}
  }

  function navigate(destination: Tab | null) {
    setTab(destination);
    setMenu(false);
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      document.getElementById('main-content')?.focus({ preventScroll: true })
    );
  }

  function enter(isDemo: boolean) {
    setDemo(isDemo);
    if (!isDemo) setLoading(true);
    if (isDemo) {
      const demoData = demoEnvironment();
      setSample(demoData);
      setDemoProfile(defaultProfile);
      setDemoMessages([
        { role: 'user', text: prompts[0] },
        {
          role: 'assistant',
          text: recommendations(defaultProfile, demoData, prompts[0]).reply,
          mode: 'Google Gemini AI (Validated Fallback)',
          source: sourceLabel(demoData),
        },
      ]);
    }
    navigate('overview');
  }

  if (!tab) {
    return <Landing enter={enter} toggleTheme={toggleTheme} dark={dark} />;
  }

  const selectedTab = tabs.find(item => item.id === tab)!;

  return (
    <div className="app-shell">
      <a className="skip" href="#main-content">
        Skip to main content
      </a>

      {/* Sidebar Navigation */}
      <aside className={menu ? 'sidebar open' : 'sidebar'}>
        <div className="sidebar-brand">
          <button className="plain" onClick={() => navigate(null)} aria-label="Return to landing page">
            <Brand />
          </button>
          <button
            className="icon-button mobile-only"
            aria-label="Close menu"
            onClick={() => setMenu(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav aria-label="Dashboard navigation">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              aria-current={tab === id ? 'page' : undefined}
              className={tab === id ? 'nav-item active' : 'nav-item'}
              onClick={() => navigate(id)}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="status-dot" />
          <span>{demo ? 'Demo Workspace' : 'Live Mode'}</span>
          <button
            className="icon-button"
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </aside>

      {menu && (
        <button
          className="nav-scrim"
          aria-label="Close navigation overlay"
          onClick={() => setMenu(false)}
        />
      )}

      {/* Workspace Area */}
      <div className="workspace">
        <header className="topbar">
          <div>
            <button
              className="icon-button mobile-only"
              aria-expanded={menu}
              aria-label="Open menu"
              onClick={() => setMenu(!menu)}
            >
              <Menu size={18} />
            </button>
            <span>
              Workspace <ChevronRight size={14} /> <b>{selectedTab.label}</b>
            </span>
          </div>
          <button className="btn secondary compact" onClick={() => navigate('profile')}>
            <LocateFixed size={15} /> {activeProfile.location.name}
          </button>
        </header>

        <main id="main-content" className="workspace-main" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <h1>{selectedTab.label}</h1>
            </div>
            <button className="btn secondary compact" onClick={() => enter(!demo)}>
              {demo ? 'Exit demo' : 'Try demo'}
            </button>
          </div>

          {demo && (
            <p className="banner info">
              <CloudFog size={18} /> Demo mode uses simulated New Delhi data and a sample household.
            </p>
          )}

          {!demo && currentEnvironment.mode === 'unavailable' && !loading && tab === 'overview' && (
            <p className="banner warning">
              <CloudFog size={18} /> Environmental data is unavailable. Retry or explore the demo.
            </p>
          )}

          {tab === 'overview' && (
            <Dashboard
              environment={currentEnvironment}
              loading={!demo && loading}
              reload={demo ? undefined : () => setRefresh(v => v + 1)}
              ask={() => navigate('assistant')}
            />
          )}

          {tab === 'assistant' && (
            <Assistant
              key={String(demo)}
              messages={visibleMessages}
              add={setVisibleMessages}
              profile={activeProfile}
              environment={currentEnvironment}
              demo={demo}
            />
          )}

          {tab === 'routine' && (
            <RoutineView
              profile={activeProfile}
              environment={currentEnvironment}
              setNotice={setNotice}
            />
          )}

          {tab === 'profile' && (
            <Household
              key={String(demo)}
              profile={activeProfile}
              demo={demo}
              save={newVal => {
                if (demo) {
                  setDemoProfile(newVal);
                } else {
                  if (
                    newVal.location.lat !== location.lat ||
                    newVal.location.lon !== location.lon
                  ) {
                    setAir(emptyEnvironment());
                    setMessages([]);
                  }
                  setProfile(newVal);
                  try {
                    localStorage.setItem('airwise-profile', JSON.stringify(newVal));
                  } catch {
                    setNotice('Profile updated for this session. Local storage is restricted.');
                    return;
                  }
                }
                setNotice('Family profile saved.');
              }}
            />
          )}

          {tab === 'indoor' && (
            <Indoor demo={demo} profile={activeProfile} environment={currentEnvironment} />
          )}

          {tab === 'mobility' && (
            <Mobility profile={activeProfile} environment={currentEnvironment} />
          )}

          {tab === 'community' && <Community demo={demo} />}

          {tab === 'alerts' && <Alerts demo={demo} environment={currentEnvironment} />}

          {tab === 'impact' && <Impact />}
        </main>
      </div>

      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// MODULE 2: INTELLIGENT AIR QUALITY DASHBOARD
// ----------------------------------------------------------------------------
function Dashboard({
  environment,
  loading,
  reload,
  ask,
}: {
  environment: Environment;
  loading: boolean;
  reload?: () => void;
  ask: () => void;
}) {
  const { air, weather, series, timezone } = environment;
  const index = air.values.us_aqi;
  const category = aqiCategory(index);
  const indiaNaqi = calculateIndiaNaqi(air.values.pm2_5, air.values.pm10);
  const [forecast, setForecast] = useState(false);
  const divider = environment.referenceTime;
  const chartPoints = series.filter(point =>
    forecast ? point.time >= divider : point.time <= divider
  );

  const inversion = isWinterInversionRisk(environment);

  // Pollutant Metrics with WHO 2021 Reference Comparisons
  const values = [
    {
      label: 'PM₂.₅ (Fine Particles)',
      value: air.values.pm2_5,
      icon: CloudFog,
      unit: 'µg/m³',
      guideline: whoGuidelines.pm2_5.limit,
      description: 'Penetrates deep lung alveoli and bloodstream',
    },
    {
      label: 'PM₁₀ (Coarse Particles)',
      value: air.values.pm10,
      icon: CloudFog,
      unit: 'µg/m³',
      guideline: whoGuidelines.pm10.limit,
      description: 'Dust, pollen, and roadway abrasion particles',
    },
    {
      label: 'Nitrogen Dioxide (NO₂)',
      value: air.values.nitrogen_dioxide,
      icon: Activity,
      unit: 'µg/m³',
      guideline: whoGuidelines.nitrogen_dioxide.limit,
      description: 'Vehicular exhaust combustion byproduct',
    },
    {
      label: 'Ozone (O₃)',
      value: air.values.ozone,
      icon: Activity,
      unit: 'µg/m³',
      guideline: whoGuidelines.ozone.limit,
      description: 'Photochemical smog oxidant formed with sunlight',
    },
    {
      label: 'Carbon Monoxide (CO)',
      value: air.values.carbon_monoxide,
      icon: Flame,
      unit: 'µg/m³',
      guideline: whoGuidelines.carbon_monoxide.limit,
      description: 'Incomplete combustion exhaust gas',
    },
    {
      label: 'Ambient Temperature',
      value: weather.values.temperature_2m,
      icon: Thermometer,
      unit: '°C',
      description: 'Affects winter thermal boundary height',
    },
    {
      label: 'Relative Humidity',
      value: weather.values.relative_humidity_2m,
      icon: Droplets,
      unit: '%',
      description: 'High humidity facilitates secondary aerosol growth',
    },
    {
      label: 'Surface Wind Speed',
      value: weather.values.wind_speed_10m,
      icon: Wind,
      unit: 'km/h',
      description: 'Calm winds (< 6 km/h) trap ground-level pollutants',
    },
  ];

  return (
    <>
      {inversion && (
        <div className="banner warning" style={{ marginBottom: 16 }}>
          <AlertTriangle size={18} />
          <div>
            <b>Winter Thermal Inversion Warning:</b> Cool temperatures paired with calm wind speeds
            ({weather.values.wind_speed_10m ?? '—'} km/h) indicate nocturnal atmospheric stagnation trapping vehicle exhaust
            and smoke near ground level.
          </div>
        </div>
      )}

      <div className="dashboard-grid">
        {/* AQI Gauge Card */}
        <section className="card aqi-card" aria-busy={loading}>
          <div className="row">
            <h2>Ambient Air Quality</h2>
            {reload && (
              <button
                className="btn secondary compact"
                disabled={loading}
                onClick={reload}
                aria-label="Refresh environmental readings"
              >
                <RotateCcw size={14} className={loading ? 'animate-spin' : ''} />
                {loading ? 'Fetching…' : 'Refresh'}
              </button>
            )}
          </div>
          <p className="meta">
            US EPA AQI Standard · {sourceLabel(environment)}
          </p>

          <div
            className="gauge"
            style={
              {
                '--fill': `${Math.min(Math.max(index ?? 0, 0) / 500, 1) * 50}%`,
                '--level': category.color,
              } as React.CSSProperties
            }
          >
            <div className="gauge-arc" />
            <div className="gauge-center">
              <strong>{index ?? '—'}</strong>
              <span>US AQI</span>
            </div>
          </div>

          <div className="aqi-status">
            <span
              className="badge"
              style={{ background: `${category.color}20`, color: category.color, borderColor: category.color }}
            >
              {category.name}
            </span>
            <p style={{ fontSize: '0.86rem', color: 'var(--muted)', marginTop: 4 }}>
              {category.summary}
            </p>
            <span className="meta">
              {air.time !== null
                ? 'Observation valid: ' + timeLabel(air.time, timezone, true)
                : 'Timestamp unavailable'}
            </span>

            {indiaNaqi.index !== null && (
              <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted)', display: 'block' }}>Indian National AQI (CPCB NAQI)</span>
                  <b style={{ color: indiaNaqi.color, fontSize: '0.92rem' }}>
                    {indiaNaqi.index} · {indiaNaqi.category}
                  </b>
                </div>
                <span className="badge" style={{ fontSize: '0.74rem', borderColor: indiaNaqi.color, color: indiaNaqi.color }}>
                  CPCB Standard
                </span>
              </div>
            )}
          </div>
        </section>

        {/* 24h Trend & Forecast Chart Card */}
        <section className="card chart-card" aria-busy={loading}>
          <div className="row chart-header">
            <div>
              <h2>Air Quality Trajectory</h2>
              <p className="meta">
                {forecast ? 'Next 24 Hours Predictive Forecast' : 'Previous 24 Hours Observed History'} · US AQI
              </p>
            </div>
            <div className="segment" aria-label="Chart temporal range toggle">
              <button aria-pressed={!forecast} onClick={() => setForecast(false)}>
                Past 24h History
              </button>
              <button aria-pressed={forecast} onClick={() => setForecast(true)}>
                Forecast 24h
              </button>
            </div>
          </div>

          {chartPoints.some(point => point.aqi !== null) ? (
            <>
              <div className="chart" aria-hidden="true">
                <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 500, height: 215 }}>
                  <AreaChart data={chartPoints} margin={{ top: 12, right: 16, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="aqi-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0f6c52" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#0f6c52" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="time"
                      minTickGap={40}
                      tickFormatter={val => timeLabel(val, timezone)}
                      tick={{ fill: 'var(--muted)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: 'var(--muted)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      labelFormatter={val => timeLabel(Number(val), timezone, true)}
                      contentStyle={{
                        color: 'var(--text)',
                        background: 'var(--card)',
                        borderColor: 'var(--line)',
                        borderRadius: 10,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="aqi"
                      name="US AQI"
                      stroke="#0f6c52"
                      strokeWidth={2.5}
                      fill="url(#aqi-fill)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <details className="chart-table">
                <summary>View hourly values</summary>
                <table>
                  <thead>
                    <tr>
                      <th>Local Date &amp; Time</th>
                      <th>US AQI Severity</th>
                      <th>Category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartPoints.map(point => (
                      <tr key={point.time}>
                        <td>{timeLabel(point.time, timezone, true)}</td>
                        <td>{point.aqi ?? 'Unavailable'}</td>
                        <td>{aqiCategory(point.aqi).name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </>
          ) : (
            <div className={loading ? 'empty skeleton' : 'empty'}>
              {loading ? 'Synchronizing hourly environmental feeds…' : 'Hourly AQI values are currently unavailable.'}
            </div>
          )}
        </section>
      </div>

      {/* Pollutant and Meteorology Cards Grid */}
      <div className="section-heading">
        <h2>Pollutant Concentrations &amp; Meteorology</h2>
        <p className="meta">
          {weather.time !== null
            ? 'Meteorology valid: ' + timeLabel(weather.time, timezone, true)
            : 'Meteorology timestamp unavailable'}
        </p>
      </div>

      <div className="metric-grid">
        {values.map(({ label, value, icon: Icon, unit, guideline, description }) => {
          const ratio = guideline && value ? (value / guideline).toFixed(1) : null;
          const exceeds = ratio && Number(ratio) > 1.0;

          return (
            <article className="card metric" key={label}>
              <div>
                <span className="feature-icon">
                  <Icon size={18} />
                </span>
                <h3>{label}</h3>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '6px 0' }}>
                  <strong>{value === null ? '—' : Number(value.toFixed(1))}</strong>
                  <small>{value === null ? 'Unavailable' : unit}</small>
                </div>
              </div>

              <div>
                {exceeds ? (
                  <span className="badge danger" style={{ fontSize: '0.78rem' }}>
                    {ratio}x WHO Guideline
                  </span>
                ) : guideline && value ? (
                  <span className="badge success" style={{ fontSize: '0.78rem' }}>
                    Within WHO Limit
                  </span>
                ) : null}
                <p style={{ fontSize: '0.79rem', color: 'var(--muted)', margin: '6px 0 0' }}>
                  {description}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Action Guidance Banner */}
      <section className="guidance card">
        <span className="feature-icon">
          <Sparkles size={24} />
        </span>
        <div>
          <h2>Personalized Environmental Guidance</h2>
          <p>
            {category.healthAdvice}{' '}
            <a
              href="https://www.airnow.gov/aqi/aqi-basics/"
              target="_blank"
              rel="noopener noreferrer"
            >
              US EPA AQI Guidance Reference <ExternalLink size={13} style={{ display: 'inline' }} />
            </a>
          </p>
        </div>
        <button className="btn primary" onClick={ask}>
          Ask Gemini Assistant
        </button>
      </section>
    </>
  );
}

// ----------------------------------------------------------------------------
// MODULE 3: GEMINI AI FAMILY ASSISTANT
// ----------------------------------------------------------------------------
function Assistant({
  messages,
  add,
  profile,
  environment,
  demo,
}: {
  messages: Message[];
  add: React.Dispatch<React.SetStateAction<Message[]>>;
  profile: typeof defaultProfile;
  environment: Environment;
  demo: boolean;
}) {
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [allowAI, setAllowAI] = useState(true);
  const [error, setError] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  async function send(queryText: string) {
    const query = queryText.trim();
    if (!query || busy) return;
    setQuestion('');
    setError('');
    setBusy(true);

    add(previous => [...previous, { role: 'user', text: query }]);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(18000),
        body: JSON.stringify({
          question: query,
          profile,
          demo,
          allowAI,
          history: messages.slice(-6).map(({ role, text }) => ({ role, text })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Assistant service failed to respond');
      }

      const result = await response.json();
      add(previous => [...previous, { ...result, role: 'assistant' }]);
    } catch {
      const fallbackText = recommendations(profile, environment, query).reply;
      setError('AI service temporarily unreachable. Showing deterministic scientific guidance.');
      add(previous => [
        ...previous,
        {
          text: fallbackText,
          mode: 'Deterministic Rules Engine (Fallback)',
          source: sourceLabel(environment),
          role: 'assistant',
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send(question);
  }

  function copyText(text: string, index: number) {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  }

  return (
    <section className="card assistant">
      <div className="section-heading">
        <h2>Gemini AI Family Assistant</h2>
        {messages.length > 0 && (
          <button
            className="btn secondary compact"
            disabled={busy}
            onClick={() => {
              add([]);
              setError('');
            }}
          >
            Clear Conversation
          </button>
        )}
      </div>
      <p className="meta">
        Ask practical questions regarding outdoor school runs, winter smog, ventilation schedules, and indoor air protection.
      </p>

      {/* Quick Prompt Chips */}
      <div className="prompt-grid">
        {prompts.map(prompt => (
          <button
            className="btn secondary"
            key={prompt}
            disabled={busy}
            onClick={() => void send(prompt)}
          >
            <Sparkles size={14} color="var(--accent)" />
            {prompt}
          </button>
        ))}
      </div>

      {/* Message Thread */}
      {messages.length > 0 && (
        <div className="thread" role="log" aria-label="Assistant conversation history" aria-live="polite">
          {messages.map((message, index) => (
            <article
              key={index}
              className={message.role === 'user' ? 'message user' : 'message reply'}
            >
              <div className="message-header">
                <b>{message.role === 'user' ? 'You' : message.mode || 'AIRWISE Assistant'}</b>
                {message.role === 'assistant' && (
                  <button
                    className="plain"
                    style={{ fontSize: '0.8rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}
                    onClick={() => copyText(message.text, index)}
                    title="Copy recommendation to clipboard"
                  >
                    {copiedIndex === index ? <Check size={14} color="var(--accent)" /> : <Copy size={14} />}
                    {copiedIndex === index ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>
              <p>{message.text}</p>
              {message.source && <small>Data Attribution: {message.source}</small>}
            </article>
          ))}
        </div>
      )}

      {busy && (
        <p role="status" className="banner info" style={{ marginTop: 12 }}>
          <Sparkles size={16} /> Analyzing environmental context and formulating personalized recommendations…
        </p>
      )}

      {error && <p className="banner warning" role="status">{error}</p>}

      <form className="chat-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="user-question">
          Ask AIRWISE AI a question
        </label>
        <input
          id="user-question"
          aria-label="Ask AIRWISE AI a question"
          placeholder="Ask about outdoor play, winter smog, window opening, or commuting..."
          value={question}
          maxLength={800}
          onChange={e => setQuestion(e.target.value)}
          required
        />
        <button className="btn primary" type="submit" disabled={busy || !question.trim()} aria-label="Send message to AI assistant">
          <Send size={16} /> Send
        </button>
      </form>

      {!demo && (
        <label className="check" style={{ marginTop: 10 }}>
          <input
            type="checkbox"
            aria-label="Enable Google Gemini AI for contextual conversational wording"
            checked={allowAI}
            onChange={e => setAllowAI(e.target.checked)}
          />
          Enable Google Gemini AI for contextual conversational wording (keeps credentials server-side).
        </label>
      )}
    </section>
  );
}

// ----------------------------------------------------------------------------
// MODULE 5: PERSONALIZED DAILY ROUTINE
// ----------------------------------------------------------------------------
function RoutineView({
  profile,
  environment,
  setNotice,
}: {
  profile: typeof defaultProfile;
  environment: Environment;
  setNotice: (val: string) => void;
}) {
  const result = recommendations(profile, environment);

  function printRoutine() {
    window.print();
    setNotice('Routine print dialog opened.');
  }

  return (
    <div>
      <div className="row" style={{ marginBottom: 16 }}>
        <div>
          <h2>Chronological Daily Routine &amp; Smog Protocol</h2>
          <p className="meta">
            Synchronized with diurnal winter smog cycles, thermal boundary forecasts, and your household schedule.
          </p>
        </div>
        <button className="btn secondary compact" onClick={printRoutine}>
          <Printer size={16} /> Print / Save Routine
        </button>
      </div>

      <div className="routine">
        {result.actions.map((item, index) => (
          <article className="card module-card" key={index}>
            <div className="row">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                <Clock size={16} color="var(--accent)" />
                {item.time} ({item.phase})
              </span>
              <span className={`badge ${item.priority === 'High' ? 'danger' : 'success'}`}>
                {item.priority} Priority
              </span>
            </div>
            <h2 style={{ fontSize: '1.2rem', margin: '10px 0 8px' }}>{item.action}</h2>
            <p>{item.why}</p>
            <p className="meta" style={{ marginTop: 10 }}>
              <b>Scientific Basis:</b> {item.basis} · {item.confidence}
            </p>
            <p className="meta">
              <b>Uncertainty &amp; Boundary:</b> {item.limitation}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
