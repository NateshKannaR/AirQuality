import {
  Bike,
  CalendarDays,
  ExternalLink,
  Gauge,
  House,
  Leaf,
  LocateFixed,
  Moon,
  Shield,
  Sparkles,
  Sun,
  Users,
  Wind,
} from 'lucide-react';
import { aqiCategory, demoEnvironment } from '../../lib/domain';
import { Brand } from '../components/Brand';

export function Landing({
  enter,
  toggleTheme,
  dark,
}: {
  enter: (demo: boolean) => void;
  toggleTheme: () => void;
  dark: boolean;
}) {
  // Fixed epoch timestamp ensures deterministic SSR and client hydration.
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
            <p className="eyebrow"><Wind size={17} aria-hidden="true" /> Air quality for families</p>
            <h1>Breathe smarter.<br /><em>Live healthier.</em></h1>
            <p>Check your local air forecast and decide when to head out, open windows, or change your commute.</p>
            <div className="actions">
              <button className="btn primary" onClick={() => enter(false)}><Gauge size={18} aria-hidden="true" /> Open dashboard</button>
              <button className="btn secondary" onClick={() => enter(true)}>Explore the demo</button>
            </div>
          </div>

          <figure className="hero-image">
            <div className="hero-scene" role="img" aria-label="Illustration of the New Delhi skyline at sunrise" />
            <figcaption className="hero-sample">
              <div className="sample-location">
                <span className="sample-icon"><LocateFixed size={19} aria-hidden="true" /></span>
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
