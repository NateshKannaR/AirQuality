'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Bike,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  CloudFog,
  Gauge,
  House,
  Leaf,
  LocateFixed,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import {
  defaultProfile,
  demoEnvironment,
  emptyEnvironment,
  profileSchema,
  type Environment,
} from '../lib/domain';
import { Brand } from './components/Brand';
import { type Message, demoConversation } from './features/conversation';
import { useEnvironment } from './hooks/useEnvironment';
import { Landing } from './features/Landing';

function LoadingView() {
  return <p role="status">Loading workspace view…</p>;
}

const Dashboard = dynamic(() => import('./features/Dashboard'), { loading: LoadingView });
const Assistant = dynamic(() => import('./features/Assistant'), { loading: LoadingView });
const RoutineView = dynamic(() => import('./features/Routine'), { loading: LoadingView });
const Household = dynamic(() => import('./features/Household'), { loading: LoadingView });
const Indoor = dynamic(() => import('./features/Indoor'), { loading: LoadingView });
const Mobility = dynamic(() => import('./features/Mobility'), { loading: LoadingView });
const Community = dynamic(() => import('./features/Community'), { loading: LoadingView });
const Alerts = dynamic(() => import('./features/Alerts'), { loading: LoadingView });
const Impact = dynamic(() => import('./features/Impact'), { loading: LoadingView });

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

export default function Airwise() {
  const [tab, setTab] = useState<Tab | null>(null);
  const [profile, setProfile] = useState(defaultProfile);
  const [demoProfile, setDemoProfile] = useState(defaultProfile);
  const [demo, setDemo] = useState(false);
  const [sample, setSample] = useState<Environment>(emptyEnvironment);
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const menuClose = useRef<HTMLButtonElement>(null);
  const [notice, setNotice] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [demoMessages, setDemoMessages] = useState<Message[]>([]);

  const activeProfile = demo ? demoProfile : profile;
  const visibleMessages = demo ? demoMessages : messages;
  const setVisibleMessages = demo ? setDemoMessages : setMessages;
  const location = profile.location;
  const { air, loading, reload } = useEnvironment(location, tab !== null && !demo && ready);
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
    } catch {
      // Storage may be restricted in private browsing.
    }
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
    if (isDemo) {
      const demoData = demoEnvironment();
      setSample(demoData);
      setDemoProfile(defaultProfile);
      setDemoMessages(demoConversation(demoData));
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
          <button className="plain" onClick={() => navigate(null)} aria-label="AIRWISE AI home">
            <Brand />
          </button>
          <button
            className="icon-button mobile-only"
            aria-label="Close menu"
            ref={menuClose}
            onClick={closeMenu}
          >
            <X size={18} aria-hidden="true" />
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
            {dark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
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
              <Menu size={18} aria-hidden="true" />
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
              <CloudFog size={18} aria-hidden="true" /> Environmental data is unavailable. Retry or explore the demo.
            </p>
          )}

          {tab === 'overview' && (
            <Dashboard
              environment={currentEnvironment}
              loading={!demo && loading}
              reload={demo ? undefined : reload}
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
