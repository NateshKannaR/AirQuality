'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertTriangle,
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
  const sampleIndex = demoEnvironment(0).air.values.us_aqi;
  const sampleCategory = aqiCategory(sampleIndex);
  return (
    <div className="landing">
      <a className="skip" href="#main-content">Skip to main content</a>
      <header className="landing-nav wrap">
        <Brand />
        <nav aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#science">Data sources</a>
          <button
            className="icon-button"
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <button className="btn primary" onClick={() => enter(false)}>Get started</button>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="hero wrap">
          <div className="hero-copy">
            <p className="eyebrow"><Wind size={17} /> Air quality for families</p>
            <h1>Breathe smarter.<br /><em>Live healthier.</em></h1>
            <p>Check your local air forecast and decide when to head out, open windows, or change your commute.</p>
            <div className="actions">
              <button className="btn primary" onClick={() => enter(false)}><Gauge size={18} /> Open dashboard</button>
              <button className="btn secondary" onClick={() => enter(true)}>Explore the demo</button>
            </div>
          </div>

          <figure className="hero-image">
            <div className="hero-scene" role="img" aria-label="Illustration of the New Delhi skyline at sunrise" />
            <figcaption className="hero-sample">
              <div className="sample-location">
                <span className="sample-icon"><LocateFixed size={19} /></span>
                <div><b>New Delhi, India</b><small>Demo conditions</small></div>
              </div>
              <div className="sample-reading">
                <strong>{sampleIndex}</strong>
                <div><small>US AQI</small><b>{sampleCategory.name}</b></div>
              </div>
            </figcaption>
          </figure>
        </section>

        <section className="stat-band" aria-label="Global air pollution statistics">
          <div className="wrap stats">
            <div><strong>99%</strong><span>of people lived where air exceeded WHO guideline levels in 2019</span></div>
            <div><strong>4.2M</strong><span>premature deaths linked to outdoor air pollution worldwide in 2019</span></div>
            <a href="https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health" target="_blank" rel="noopener noreferrer">
              WHO fact sheet <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="wrap landing-section" id="features">
          <h2>Plan around the air you breathe.</h2>
          <div className="feature-grid">
            {[
              { icon: Gauge, title: 'Air dashboard', body: 'See current outdoor AQI, pollutant estimates and how conditions may change over the next 24 hours.' },
              { icon: Sparkles, title: 'Family assistant', body: 'Ask about outdoor play, ventilation or commuting and get guidance based on your household and local conditions.' },
              { icon: CalendarDays, title: 'Daily routine', body: 'Plan school runs, exercise and time outdoors around the forecast.' },
              { icon: House, title: 'Indoor air lab', body: 'Work through an indoor air checklist, compare filter capacity and set a maintenance reminder.' },
              { icon: Bike, title: 'Mobility planner', body: 'Compare travel time, estimated emissions and outdoor exposure for your commute.' },
              { icon: Leaf, title: 'Impact calculator', body: 'Estimate how changes to travel and electricity use can reduce monthly emissions.' },
            ].map(({ icon: Icon, title, body }) => (
              <article className="card feature" key={title}>
                <span className="feature-icon"><Icon size={22} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap landing-section how" id="how">
          <div>
            <p className="eyebrow">How it works</p>
            <h2>Build a plan for your household.</h2>
          </div>
          <ol>
            {[
              { icon: LocateFixed, title: 'Choose a location', body: 'Search for your city or use your device location.' },
              { icon: Users, title: 'Set up your household', body: 'Add family members, schedules, ventilation and transport preferences.' },
              { icon: CalendarDays, title: 'Check the air and plan ahead', body: 'Use your forecast, routine and custom alert thresholds to adjust your day.' },
            ].map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <span className="feature-icon"><Icon size={18} aria-hidden="true" /></span>
                <div><h3>{title}</h3><p>{body}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap landing-section" id="science">
          <div className="science-card">
            <span className="feature-icon"><Shield size={22} aria-hidden="true" /></span>
            <div>
              <h2>Know where your readings come from.</h2>
              <p>Outdoor estimates and forecasts come from Open-Meteo and CAMS. The dashboard labels simulated data and flags missing readings. Indoor recommendations use the details you share about your home.</p>
              <a href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noopener noreferrer">
                See the air quality data source <ExternalLink size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section className="wrap landing-section">
          <div className="end-cta">
            <div>
              <h2>Try a winter smog scenario.</h2>
              <p>Explore a New Delhi forecast and see how a sample family could plan its day.</p>
            </div>
            <button className="btn" onClick={() => enter(true)}>Explore the demo</button>
          </div>
        </section>
      </main>

      <footer className="wrap footer">
        <Brand />
        <p>Built for Hack2Skill Challenge 6</p>
        <a href="https://www.airnow.gov/aqi/aqi-basics/" target="_blank" rel="noopener noreferrer">US AQI reference</a>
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
  const menuToggle = useRef<HTMLButtonElement>(null);
  const menuClose = useRef<HTMLButtonElement>(null);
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

  useEffect(() => {
    if (!menu) return;
    menuClose.current?.focus();
    const media = window.matchMedia('(max-width: 900px)');
    function closeOnDesktop() {
      if (!media.matches) setMenu(false);
    }
    media.addEventListener('change', closeOnDesktop);
    return () => media.removeEventListener('change', closeOnDesktop);
  }, [menu]);

  function closeMenu() {
    setMenu(false);
    requestAnimationFrame(() => menuToggle.current?.focus());
  }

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

  const selectedTab = tabs.find(item => item.id === tab) ?? tabs[0];

  return (
    <div className="app-shell">
      <a className="skip" href="#main-content" tabIndex={menu ? -1 : undefined}>
        Skip to main content
      </a>

      {/* Sidebar Navigation */}
      <aside
        className={menu ? 'sidebar open' : 'sidebar'}
        onKeyDown={event => {
          if (menu && event.key === 'Escape') closeMenu();
        }}
      >
        <div className="sidebar-brand">
          <button className="plain" onClick={() => navigate(null)} aria-label="Return to landing page">
            <Brand />
          </button>
          <button
            className="icon-button mobile-only"
            aria-label="Close menu"
            ref={menuClose}
            onClick={closeMenu}
          >
            <X size={18} />
          </button>
        </div>

        <nav id="workspace-navigation" aria-label="Dashboard navigation">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              aria-current={tab === id ? 'page' : undefined}
              className={tab === id ? 'nav-item active' : 'nav-item'}
              onClick={() => navigate(id)}
            >
              <Icon size={19} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="status-dot" />
          <span>{demo ? 'Demo workspace' : 'Local workspace'}</span>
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
          tabIndex={-1}
          onClick={closeMenu}
        />
      )}

      {/* Workspace Area */}
      <div className="workspace" inert={menu}>
        <header className="topbar">
          <div>
            <button
              className="icon-button mobile-only"
              aria-expanded={menu}
              aria-controls="workspace-navigation"
              aria-label="Open menu"
              ref={menuToggle}
              onClick={() => setMenu(true)}
            >
              <Menu size={18} />
            </button>
            <span className="breadcrumb">Workspace <ChevronRight size={14} aria-hidden="true" /> <b>{selectedTab.label}</b></span>
          </div>
          <button className="btn secondary compact location-button" onClick={() => navigate('profile')}>
            <LocateFixed size={16} aria-hidden="true" /> <span>{activeProfile.location.name}</span>
          </button>
        </header>

        <main id="main-content" className="workspace-main" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <h1>{selectedTab.label}</h1>
              {tab === 'overview' && <p className="page-intro">Local conditions and the next 24 hours.</p>}
            </div>
            <button className="btn secondary compact" onClick={() => enter(!demo)}>
              {demo ? 'Exit demo' : 'Try demo'}
            </button>
          </div>

          {demo && (
            <p className="banner demo-banner">
              <CloudFog size={18} aria-hidden="true" /> Demo mode uses simulated New Delhi data and a sample household.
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
  const chartReadings = chartPoints.flatMap(point => point.aqi === null ? [] : [point.aqi]);
  const inversion = isWinterInversionRisk(environment);

  const pollutants = [
    { label: 'Fine particles (PM₂.₅)', value: air.values.pm2_5, icon: CloudFog, unit: 'µg/m³', guideline: whoGuidelines.pm2_5 },
    { label: 'Coarse particles (PM₁₀)', value: air.values.pm10, icon: CloudFog, unit: 'µg/m³', guideline: whoGuidelines.pm10 },
    { label: 'Nitrogen dioxide (NO₂)', value: air.values.nitrogen_dioxide, icon: Activity, unit: 'µg/m³', guideline: whoGuidelines.nitrogen_dioxide },
    { label: 'Ozone (O₃)', value: air.values.ozone, icon: Activity, unit: 'µg/m³', guideline: whoGuidelines.ozone },
    { label: 'Carbon monoxide (CO)', value: air.values.carbon_monoxide, icon: Flame, unit: 'µg/m³', guideline: whoGuidelines.carbon_monoxide },
  ];
  const weatherReadings = [
    { label: 'Temperature', value: weather.values.temperature_2m, icon: Thermometer, unit: '°C' },
    { label: 'Relative humidity', value: weather.values.relative_humidity_2m, icon: Droplets, unit: '%' },
    { label: 'Wind speed', value: weather.values.wind_speed_10m, icon: Wind, unit: 'km/h' },
  ];

  return (
    <>
      {inversion && (
        <div className="banner warning">
          <AlertTriangle size={18} aria-hidden="true" />
          <p><b>Possible winter inversion.</b> Cool temperatures and light winds can let pollution build up near the ground.</p>
        </div>
      )}

      <div className="dashboard-grid">
        <section className="card aqi-card" aria-busy={loading}>
          <div className="row aqi-heading">
            <h2><Gauge size={19} aria-hidden="true" /> Outdoor air quality</h2>
            {reload && (
              <button className="btn secondary compact" disabled={loading} onClick={reload} aria-label="Refresh environmental readings">
                <RotateCcw size={14} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
                {loading ? 'Fetching…' : 'Refresh'}
              </button>
            )}
          </div>
          <p className="meta">{sourceLabel(environment)}</p>

          <div className="aqi-reading" style={{ '--fill': `${Math.min(Math.max(index ?? 0, 0) / 500, 1) * 50}%`, '--level': category.color } as React.CSSProperties}>
            <div className="gauge">
              <div className="gauge-arc" aria-hidden="true" />
              <div className="gauge-center">
                <strong>{index ?? '—'}</strong>
                <span>US AQI</span>
              </div>
            </div>
            <div className="aqi-status">
              <span className="badge aqi-category">{category.name}</span>
              <p>{category.summary}</p>
              <span className="meta">
                {air.time === null ? 'Timestamp unavailable' : 'Valid ' + timeLabel(air.time, timezone, true)}
              </span>
            </div>
          </div>

          {indiaNaqi.index !== null && (
            <div className="aqi-secondary">
              <span>Indian AQI estimate <small>Based on PM₂.₅ and PM₁₀</small></span>
              <b>{indiaNaqi.index} · {indiaNaqi.category}</b>
            </div>
          )}
        </section>

        <section className="card chart-card" aria-busy={loading}>
          <div className="row chart-header">
            <div>
              <h2>Air quality trend</h2>
              <p className="meta">{forecast ? 'Next 24 hours' : 'Previous 24 hours'} · US AQI</p>
            </div>
            <div className="segment" role="group" aria-label="Chart time range">
              <button aria-pressed={!forecast} onClick={() => setForecast(false)}>History</button>
              <button aria-pressed={forecast} onClick={() => setForecast(true)}>Forecast</button>
            </div>
          </div>

          {chartReadings.length > 0 ? (
            <>
              <div className="chart" aria-hidden="true">
                <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 500, height: 245 }}>
                  <AreaChart data={chartPoints} accessibilityLayer={false} margin={{ top: 14, right: 14, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="aqi-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--chart-ink)" stopOpacity={0.27} />
                        <stop offset="100%" stopColor="var(--chart-ink)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 4" />
                    <XAxis dataKey="time" minTickGap={30} tickFormatter={val => timeLabel(val, timezone)} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      labelFormatter={val => timeLabel(Number(val), timezone, true)}
                      contentStyle={{ color: 'var(--text)', background: 'var(--card)', borderColor: 'var(--line)', borderRadius: 10 }}
                    />
                    <Area type="monotone" dataKey="aqi" name="US AQI" stroke="var(--chart-ink)" strokeWidth={2.75} fill="url(#aqi-fill)" isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-range">
                <span>Low <b>{Math.min(...chartReadings)}</b></span>
                <span>High <b>{Math.max(...chartReadings)}</b></span>
              </div>
              <details className="chart-table">
                <summary>View hourly values</summary>
                <div className="table-scroll">
                  <table>
                    <thead><tr><th scope="col">Local time</th><th scope="col">US AQI</th><th scope="col">Category</th></tr></thead>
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
                </div>
              </details>
            </>
          ) : (
            <div className={loading ? 'empty skeleton' : 'empty'}>
              <div><Activity size={25} aria-hidden="true" /><p>{loading ? 'Loading hourly air quality…' : 'Hourly AQI values are currently unavailable.'}</p></div>
            </div>
          )}
        </section>
      </div>

      <section className="guidance card">
        <span className="feature-icon"><Sparkles size={22} aria-hidden="true" /></span>
        <div>
          <h2>Plan around today’s air</h2>
          <p>{category.healthAdvice}{' '}
            <a href="https://www.airnow.gov/aqi/aqi-basics/" target="_blank" rel="noopener noreferrer">US AQI guidance <ExternalLink size={13} aria-hidden="true" /></a>
          </p>
        </div>
        <button className="btn primary" onClick={ask}>Ask the assistant</button>
      </section>

      <section aria-labelledby="pollutants-heading">
        <div className="section-heading">
          <h2 id="pollutants-heading">Pollutants</h2>
          <p className="meta">{environment.mode === 'demo' ? 'Simulated concentrations' : 'Modeled concentrations'}</p>
        </div>
        <div className="metric-grid pollutant-grid">
          {pollutants.map(metric => <MetricCard key={metric.label} {...metric} />)}
        </div>
        <p className="meta metric-note">WHO guideline values use pollutant-specific averaging periods. A current concentration alone cannot establish whether those limits are met.</p>
      </section>

      <section aria-labelledby="weather-heading">
        <div className="section-heading">
          <h2 id="weather-heading">Weather</h2>
          <p className="meta">{weather.time === null ? 'Timestamp unavailable' : 'Valid ' + timeLabel(weather.time, timezone, true)}</p>
        </div>
        <div className="metric-grid weather-grid">
          {weatherReadings.map(metric => <MetricCard key={metric.label} {...metric} />)}
        </div>
      </section>
    </>
  );
}

function MetricCard({ label, value, icon: Icon, unit, guideline }: {
  label: string;
  value: number | null;
  icon: typeof Wind;
  unit: string;
  guideline?: (typeof whoGuidelines)[string];
}) {
  return (
    <article className="card metric">
      <span className="feature-icon"><Icon size={18} aria-hidden="true" /></span>
      <h3>{label}</h3>
      <p className="metric-reading"><strong>{value === null ? '—' : Number(value.toFixed(1))}</strong><small>{value === null ? 'Unavailable' : unit}</small></p>
      {guideline && <small className="metric-reference">WHO reference {guideline.limit} {guideline.unit}<br />{guideline.period}</small>}
    </article>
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
        <h2>Ask about your family’s air quality</h2>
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
        Choose a question below or ask about your own plans.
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
