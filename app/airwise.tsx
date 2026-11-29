'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Activity, ArrowUpRight, Bell, Bike, CalendarDays, ChevronRight, CircleHelp, CloudFog, Droplets, Gauge, House, Leaf, LocateFixed, Menu, Moon, Send, Sparkles, Sun, Thermometer, Users, Wind, X } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { aqiCategory, defaultProfile, demoEnvironment, emptyEnvironment, profileSchema, sourceLabel, timeLabel, type Environment, type Location } from '../lib/domain';
import { recommendations } from '../lib/advice';
import { Household, Impact, Indoor, Mobility, Community, Alerts } from './modules';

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
type Message = { role: 'user' | 'assistant'; text: string; mode?: string; source?: string };
const prompts = ['Can my children play outside today?', 'When should I open my windows?', 'Create a low-pollution daily routine.', 'Should I walk or use public transport today?'];
const demoConversation: Message[] = [
  { role: 'user', text: prompts[0] },
  { role: 'assistant', text: recommendations(defaultProfile, demoEnvironment(0), prompts[0]).reply, mode: 'Rules-based', source: 'Simulated New Delhi demo data' },
];

function Brand() {
  return <span className="brand"><span className="brand-mark"><Wind size={21} aria-hidden="true"/></span>AIRWISE <b>AI</b></span>;
}

function Landing({ enter, toggleTheme, dark }: { enter: (demo: boolean) => void; toggleTheme: () => void; dark: boolean }) {
  return <div className="landing">
    <header className="landing-nav wrap"><Brand/><nav aria-label="Main navigation"><a href="#features">Features</a><a href="#how">How it works</a><button className="icon-button" onClick={toggleTheme} aria-label={dark ? 'Light mode' : 'Dark mode'}>{dark ? <Sun/> : <Moon/>}</button><button className="btn primary" onClick={() => enter(false)}>Get started</button></nav></header>
    <main id="main-content" tabIndex={-1}>
      <section className="hero wrap">
        <div className="hero-copy"><p className="eyebrow"><Leaf size={15}/> FAMILY AIR QUALITY ASSISTANT</p><h1>Breathe smarter.<br/><em>Live healthier.</em></h1><p>Understand the air around you and make informed choices for your family, from the morning commute to opening a window.</p><div className="actions"><button className="btn primary" onClick={() => enter(false)}>Get started</button><button className="btn secondary" onClick={() => enter(true)}>Explore the demo</button></div></div>
        <div className="hero-image" role="img" aria-label="Editorial illustration of of a green city skyline in morning haze"></div>
      </section>
      <section className="stat-band"><div className="wrap stats"><div><strong>99%</strong><span>of people lived where air exceeded WHO guideline levels in 2019</span></div><div><strong>4.2M</strong><span>premature deaths attributed to ambient air pollution worldwide in 2019</span></div><a href="https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health">WHO ambient air pollution fact sheet <ArrowUpRight size={16}/></a></div></section>
      <section className="wrap landing-section" id="features"><p className="eyebrow">TOOLS FOR EVERYDAY DECISIONS</p><h2>Plan around the air you breathe.</h2><div className="feature-grid">{[
        { icon: Activity, title: 'See your local conditions', body: 'Check model-based air quality and weather, with pollutant breakdowns and a 24-hour outlook.' },
        { icon: Sparkles, title: 'Ask about your household', body: 'Get practical guidance for outdoor play, ventilation, indoor air and your family’s routine.' },
        { icon: Bike, title: 'Compare lower-emission trips', body: 'Estimate how taking transit, carpooling or avoiding a car trip can affect your travel emissions.' },
      ].map(({ icon: Icon, title, body }) => <article className="card feature" key={title}><span className="feature-icon"><Icon size={24}/></span><h3>{title}</h3><p>{body}</p></article>)}</div></section>
      <section className="wrap landing-section how" id="how"><div><p className="eyebrow">HOW IT WORKS</p><h2>Start with your location.</h2></div><ol><li>Choose a city or share your device location.</li><li>Set preferences for your household, home and commute.</li><li>Use your dashboard, daily routine and impact tools to plan ahead.</li></ol></section>
      <section className="wrap landing-section"><div className="end-cta"><div><h2>Small choices add up.</h2><p>Track household actions and estimate the emissions savings of lower-emission travel and energy choices.</p></div><button className="btn" onClick={() => enter(true)}>Explore the demo</button></div></section>
    </main>
    <footer className="wrap footer"><Brand/><p>Environmental information and family wellness guidance.</p><a href="https://open-meteo.com/">Environmental data by Open-Meteo</a></footer>
  </div>;
}

async function readEnvironment(location: Location, signal: AbortSignal): Promise<Environment> {
  const query = new URLSearchParams({ name: location.name, lat: String(location.lat), lon: String(location.lon) });
  const response = await fetch('/api/environment?' + query, { signal });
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
  const active = demo ? demoProfile : profile;
  const visibleMessages = demo ? demoMessages : messages;
  const setVisibleMessages = demo ? setDemoMessages : setMessages;
  const environment = demo ? sample : air;

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored = profileSchema.safeParse(JSON.parse(localStorage.getItem('airwise-profile') ?? 'null'));
        if (stored.success) setProfile(stored.data);
        setDark(localStorage.getItem('airwise-theme') === 'dark');
      } catch { /* Storage can be disabled or contain old data. */ }
      setReady(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready) document.documentElement.dataset.theme = dark ? 'dark' : 'light';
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
    const timer = setInterval(load, 300000);
    return () => { clearTimeout(first); clearInterval(timer); controller.abort(); };
  }, [live, location, refresh]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4200);
    return () => clearTimeout(timer);
  }, [notice]);

  function toggleTheme() {
    setDark(!dark);
    try { localStorage.setItem('airwise-theme', dark ? 'light' : 'dark'); } catch {}
  }

  function navigate(destination: Tab | null) {
    setTab(destination);
    setMenu(false);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => document.getElementById('main-content')?.focus({ preventScroll: true }));
  }

  function enter(isDemo: boolean) {
    setDemo(isDemo);
    if (!isDemo) setLoading(true);
    if (isDemo) {
      const data = demoEnvironment();
      setSample(data);
      setDemoProfile(defaultProfile);
      setDemoMessages([
        { role: 'user', text: prompts[0] },
        { role: 'assistant', text: recommendations(defaultProfile, data, prompts[0]).reply, mode: 'Rules-based', source: sourceLabel(data) },
      ]);
    }
    navigate('overview');
  }

  if (!tab) return <Landing enter={enter} toggleTheme={toggleTheme} dark={dark}/>;
  const selected = tabs.find(item => item.id === tab)!;

  return <div className="app-shell">
    <a className="skip" href="#main-content">Skip to content</a>
    <aside className={menu ? 'sidebar open' : 'sidebar'}>
      <div className="sidebar-brand"><button className="plain" onClick={() => navigate(null)} aria-label="Airwise home"><Brand/></button><button className="icon-button mobile-only" aria-label="Close menu" onClick={() => setMenu(false)}><X/></button></div>
      <nav aria-label="Dashboard navigation">{tabs.map(({ id, label, icon: Icon }) => <button key={id} aria-current={tab === id ? 'page' : undefined} className={tab === id ? 'nav-item active' : 'nav-item'} onClick={() => navigate(id)}><Icon size={19}/>{label}</button>)}</nav>
      <div className="sidebar-bottom"><span className="status-dot"/>{demo ? 'Demo workspace' : 'Local workspace'}<button className="icon-button" onClick={toggleTheme} aria-label={dark ? 'Light mode' : 'Dark mode'}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button></div>
    </aside>
    {menu && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMenu(false)}/>}
    <div className="workspace">
      <header className="topbar"><div><button className="icon-button mobile-only" aria-expanded={menu} aria-label="Open menu" onClick={() => setMenu(!menu)}><Menu/></button><span>Workspace <ChevronRight size={14}/> <b>{selected.label}</b></span></div><button className="btn secondary compact" onClick={() => navigate('profile')}><LocateFixed size={16}/> {active.location.name}</button></header>
      <main id="main-content" className="workspace-main" tabIndex={-1}>
        <div className="page-heading"><div><h1>{selected.label}</h1></div><button className="btn secondary compact" onClick={() => enter(!demo)}>{demo ? 'Exit demo' : 'Try demo'}</button></div>
        {demo && <p className="banner"><CloudFog size={18}/> Demo mode uses simulated New Delhi data and a sample household.</p>}
        {!demo && environment.mode === 'unavailable' && !loading && tab === 'overview' && <p className="banner"><CloudFog size={18}/> Environmental data is unavailable. Retry or explore the demo.</p>}
        {tab === 'overview' && <Dashboard environment={environment} loading={!demo && loading} reload={demo ? undefined : () => setRefresh(value => value + 1)} ask={() => navigate('assistant')}/>}
        {tab === 'assistant' && <Assistant key={String(demo)} messages={visibleMessages} add={setVisibleMessages} profile={active} environment={environment} demo={demo}/>}
        {tab === 'routine' && <div className="routine">{recommendations(active, environment).actions.map((item, index) => <article className="card module-card" key={index}><div className="row"><b>{item.time}</b><span className="badge">{item.priority}</span></div><h2>{item.action}</h2><p>{item.why}</p><p className="meta">{item.basis} · {item.confidence}</p><p className="meta">{item.limitation}</p></article>)}</div>}
        {tab === 'profile' && <Household key={String(demo)} profile={active} demo={demo} save={value => {
          if (demo) setDemoProfile(value);
          else {
            if (value.location.lat !== location.lat || value.location.lon !== location.lon) {
              setAir(emptyEnvironment());
              setMessages([]);
            }
            setProfile(value);
            try { localStorage.setItem('airwise-profile', JSON.stringify(value)); }
            catch { setNotice('Profile updated for this session. Browser storage is unavailable.'); return; }
          }
          setNotice('Family profile saved.');
        }}/>}
        {tab === 'indoor' && <Indoor demo={demo} profile={active} environment={environment}/>}
        {tab === 'mobility' && <Mobility profile={active} environment={environment}/>}
        {tab === 'community' && <Community demo={demo}/>}
        {tab === 'alerts' && <Alerts demo={demo} environment={environment}/>}
        {tab === 'impact' && <Impact/>}
      </main>
    </div>
    <div className="toast" role="status" hidden={!notice}>{notice}</div>
  </div>;
}

function Dashboard({ environment, loading, reload, ask }: { environment: Environment; loading: boolean; reload?: () => void; ask: () => void }) {
  const { air, weather, series, timezone } = environment;
  const index = air.values.us_aqi;
  const category = aqiCategory(index);
  const [forecast, setForecast] = useState(false);
  const divider = environment.referenceTime;
  const chart = series.filter(point => forecast ? point.time >= divider : point.time <= divider);
  const values = [
    { label: 'PM₂.₅', value: air.values.pm2_5, icon: CloudFog, unit: 'µg/m³' },
    { label: 'PM₁₀', value: air.values.pm10, icon: CloudFog, unit: 'µg/m³' },
    { label: 'Carbon monoxide', value: air.values.carbon_monoxide, icon: Activity, unit: 'µg/m³' },
    { label: 'Nitrogen dioxide', value: air.values.nitrogen_dioxide, icon: Activity, unit: 'µg/m³' },
    { label: 'Ozone', value: air.values.ozone, icon: Activity, unit: 'µg/m³' },
    { label: 'Temperature', value: weather.values.temperature_2m, icon: Thermometer, unit: '°C' },
    { label: 'Humidity', value: weather.values.relative_humidity_2m, icon: Droplets, unit: '%' },
    { label: 'Wind speed', value: weather.values.wind_speed_10m, icon: Wind, unit: 'km/h' },
  ];
  return <>
    <div className="dashboard-grid">
      <section className="card aqi-card" aria-busy={loading}>
        <div className="row"><h2>Outdoor air quality</h2>{reload && <button className="btn secondary compact" disabled={loading} onClick={reload}>{loading ? 'Loading…' : 'Refresh'}</button>}</div>
        <p className="meta">US AQI · {sourceLabel(environment)}</p>{environment.mode === 'model' && <p className="meta">Last checked {timeLabel(environment.referenceTime, timezone, true)}</p>}
        <div className="gauge" style={{ '--fill': Math.min(Math.max(index ?? 0, 0) / 500, 1) * 50 + '%', '--level': category.color } as React.CSSProperties}>
          <div className="gauge-arc"/><div className="gauge-center"><strong>{index ?? '—'}</strong><span>US AQI</span></div>
        </div>
        <div className="aqi-status"><span className="badge">{category.name}</span><span className="meta">{air.time !== null ? 'Air valid ' + timeLabel(air.time, timezone, true) : 'Air timestamp unavailable'}</span></div>
      </section>
      <section className="card chart-card" aria-busy={loading}>
        <div className="row chart-header"><div><h2>Air quality over time</h2><p className="meta">{forecast ? 'Next 24 hours' : 'Previous 24 hours'} · US AQI</p></div><div className="segment" aria-label="Air quality chart range"><button aria-pressed={!forecast} onClick={() => setForecast(false)}>History</button><button aria-pressed={forecast} onClick={() => setForecast(true)}>Forecast</button></div></div>
        {chart.some(point => point.aqi !== null) ? <><div className="chart" aria-hidden="true"><ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 500, height: 205 }}><AreaChart data={chart} margin={{ top: 12, right: 16, left: -20, bottom: 0 }}><defs><linearGradient id="aqi-gradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4aaf89" stopOpacity={0.42}/><stop offset="100%" stopColor="#4aaf89" stopOpacity={0.02}/></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4"/><XAxis dataKey="time" minTickGap={36} tickFormatter={value => timeLabel(value, timezone)} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false}/><YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false}/><Tooltip labelFormatter={value => timeLabel(Number(value), timezone, true)} contentStyle={{ color: 'var(--text)', background: 'var(--card)' }}/><Area type="monotone" dataKey="aqi" name="US AQI" stroke="#3d9f7b" strokeWidth={3} fill="url(#aqi-gradient)" isAnimationActive={false}/></AreaChart></ResponsiveContainer></div><details className="chart-table"><summary>View hourly values</summary><table><thead><tr><th>Local time</th><th>US AQI</th></tr></thead><tbody>{chart.map(point => <tr key={point.time}><td>{timeLabel(point.time, timezone, true)}</td><td>{point.aqi ?? 'Unavailable'}</td></tr>)}</tbody></table></details></> : <div className={loading ? 'empty skeleton' : 'empty'}>{loading ? 'Loading hourly data…' : 'Hourly air quality is unavailable.'}</div>}
      </section>
    </div>
    <div className="section-heading"><h2>Air &amp; weather conditions</h2><p className="meta">{weather.time !== null ? 'Weather valid ' + timeLabel(weather.time, timezone, true) : 'Weather timestamp unavailable'}</p></div>
    <div className="metric-grid">{values.map(({ label, value, icon: Icon, unit }) => <article className="card metric" key={label}><span className="feature-icon"><Icon size={17}/></span><h3>{label}</h3><strong>{value === null ? '—' : Number(value.toFixed(1))}</strong> <small>{value === null ? 'Unavailable' : unit}</small></article>)}</div>
    <section className="guidance card"><span className="feature-icon"><Sparkles size={24}/></span><div><h2>Plan around today’s air</h2><p>{index === null ? 'Check a local advisory before planning strenuous outdoor activity.' : index > 100 ? 'Sensitive people can consider shorter, gentler activity or an indoor alternative.' : 'Check the forecast and local conditions before extended outdoor activity.'} <a href="https://www.airnow.gov/aqi/aqi-basics/">US AQI guidance</a></p></div><button className="btn primary" onClick={ask}>Ask AIRWISE</button></section>
  </>;
}

function Assistant({ messages, add, profile, environment, demo }: {
  messages: Message[]; add: React.Dispatch<React.SetStateAction<Message[]>>;
  profile: typeof defaultProfile; environment: Environment; demo: boolean;
}) {
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [allowAI, setAllowAI] = useState(false);
  const [error, setError] = useState('');
  async function send(text: string) {
    const query = text.trim();
    if (!query || busy) return;
    setQuestion('');
    setError('');
    setBusy(true);
    add(previous => [...previous, { role: 'user', text: query }]);
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(18000),
        body: JSON.stringify({ question: query, profile, demo, allowAI, history: messages.slice(-6).map(({ role, text }) => ({ role, text })) }),
      });
      if (!response.ok) throw new Error('Assistant request failed');
      const result = await response.json();
      add(previous => [...previous, { ...result, role: 'assistant' }]);
    } catch {
      const text = recommendations(profile, environment, query).reply;
      setError('Assistant service unavailable. Showing guidance based on available dashboard data.');
      add(previous => [...previous, { text, mode: 'Rules-based', source: sourceLabel(environment), role: 'assistant' }]);
    } finally { setBusy(false); }
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    void send(question);
  }
  return <section className="card assistant">
    <div className="section-heading"><h2>Ask about your family’s air quality</h2>{messages.length > 0 && <button className="btn secondary compact" disabled={busy} onClick={() => { add([]); setError(''); }}>Clear conversation</button>}</div>
    <p className="meta">Use this guidance for environmental planning. Ask a qualified clinician about health concerns.</p>
    <div className="prompt-grid">{prompts.map(prompt => <button className="btn secondary" key={prompt} disabled={busy} onClick={() => void send(prompt)}>{prompt}</button>)}</div>
    {messages.length > 0 && <div className="thread" role="log" aria-label="Conversation" aria-live="polite">{messages.map((message, index) => <article key={index} className={message.role === 'user' ? 'message user' : 'message reply'}><b>{message.role === 'user' ? 'You' : message.mode}</b><p>{message.text}</p>{message.source && <small>{message.source}</small>}</article>)}</div>}
    {busy && <p role="status">Checking conditions and preparing guidance…</p>}
    {error && <p className="banner" role="status">{error}</p>}
    <form className="chat-form" onSubmit={submit}><label className="sr-only" htmlFor="question">Your question</label><input id="question" placeholder="Ask about outdoor play, ventilation or commuting…" value={question} maxLength={700} onChange={e => setQuestion(e.target.value)} required/><button className="btn primary" type="submit" disabled={busy || !question.trim()}><Send size={17}/> Send</button></form>
    {!demo && <label className="check"><input type="checkbox" checked={allowAI} onChange={e => setAllowAI(e.target.checked)}/> Share profile and conversation with the configured AI provider for personalized wording.</label>}
  </section>;
}
