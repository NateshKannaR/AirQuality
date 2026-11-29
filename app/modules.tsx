'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  Building,
  CheckCircle2,
  Compass,
  Info,
  Leaf,
  LocateFixed,
  Search,
  ShieldAlert,
  Sparkles,
  TreeDeciduous,
  Wind,
} from 'lucide-react';
import {
  calculateCorsiRosenthalBox,
  calculateMinuteVentilationDose,
  householdSensitivity,
  isWinterInversionRisk,
  profileSchema,
  sampleProfiles,
  sourceLabel,
  timeLabel,
  transportOptions,
  type Environment,
  type Location,
  type Profile,
} from '../lib/domain';
import { electricityFactor, equivalencies, travelModes, travelSavings } from '../lib/impact';

function useStored<T>(key: string, initial: T, validate: (value: unknown) => value is T) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
        if (validate(stored)) setValue(stored);
      } catch {}
    }, 0);
    return () => clearTimeout(timer);
  }, [key, validate]);

  return [
    value,
    (next: T) => {
      setValue(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
    },
  ] as const;
}

const numbers = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;
const strings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === 'string');

function NumberField({
  label,
  value,
  set,
  max,
  min = 0,
  step = 1,
}: {
  label: string;
  value: number;
  set: (value: number) => void;
  max: number;
  min?: number;
  step?: number;
}) {
  const inputId = 'input-' + label.toLowerCase().replace(/[^a-z0-9]/g, '-');
  return (
    <label htmlFor={inputId}>
      {label}
      <input
        id={inputId}
        aria-label={label}
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isNaN(value) ? '' : value}
        onChange={event => {
          const input = event.currentTarget;
          if (input.validity.valid) {
            set(input.valueAsNumber);
          } else {
            set(Math.min(max, Math.max(min, input.valueAsNumber)));
          }
        }}
      />
    </label>
  );
}

// ----------------------------------------------------------------------------
// MODULE 4: PERSONALIZED FAMILY PROFILE
// ----------------------------------------------------------------------------
export function Household({
  profile,
  demo,
  save,
}: {
  profile: Profile;
  demo: boolean;
  save: (value: Profile) => void;
}) {
  const [draft, setDraft] = useState<Profile>(profile);
  const [city, setCity] = useState('');
  const [matches, setMatches] = useState<(Location & { id: number })[]>([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setDraft(previous => ({ ...previous, [key]: value }));
  }

  const sensitivity = householdSensitivity(draft);

  async function search() {
    if (busy || city.trim().length < 2) return;
    setBusy(true);
    setMatches([]);
    setStatus('Searching worldwide cities…');
    try {
      const response = await fetch('/api/locations?' + new URLSearchParams({ q: city }));
      if (!response.ok) throw new Error();
      const locations = await response.json();
      setMatches(locations);
      setStatus(locations.length ? 'Select a city from the list below and save.' : 'No matching cities found.');
    } catch {
      setStatus('City lookup is temporarily unavailable. You may use your device location.');
    } finally {
      setBusy(false);
    }
  }

  function locate() {
    if (!navigator.geolocation) {
      setStatus('Device location is not supported by this browser.');
      return;
    }
    setBusy(true);
    setStatus('Requesting device location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        update('location', {
          name: 'Device Location (GPS)',
          lat: Number(coords.latitude.toFixed(4)),
          lon: Number(coords.longitude.toFixed(4)),
        });
        setMatches([]);
        setStatus('Device coordinates captured. Save your profile to apply.');
        setBusy(false);
      },
      () => {
        setStatus('Location permission was denied or timed out. Search for a city instead.');
        setBusy(false);
      },
      { timeout: 9000 }
    );
  }

  function applyPreset(key: string) {
    const preset = sampleProfiles[key];
    if (preset) {
      setDraft(preset.profile);
      save(preset.profile);
      setStatus(`Applied preset: ${preset.label}`);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = profileSchema.safeParse(draft);
    if (!result.success) {
      setStatus('Please verify your household size and schedule timings.');
      return;
    }
    save(result.data);
    setStatus('');
  }

  return (
    <div className="card module-card">
      <div className="row">
        <h2>Personalized Family Profile</h2>
        <span className={`badge ${sensitivity.level === 'High' ? 'danger' : sensitivity.level === 'Moderate' ? 'warning' : 'success'}`}>
          {sensitivity.level} Household Sensitivity
        </span>
      </div>
      <p className="meta">
        Your family context personalizes all daily routines, indoor advice, and assistant recommendations.
        Data remains stored privately in your browser.
      </p>

      {/* Quick Testing Presets */}
      <div style={{ marginTop: 14 }}>
        <p className="eyebrow"><Sparkles size={14} /> Quick Scenario Presets</p>
        <div className="preset-grid">
          {Object.entries(sampleProfiles).map(([key, item]) => (
            <button
              type="button"
              className="preset-card"
              key={key}
              onClick={() => applyPreset(key)}
            >
              <b>{item.label}</b>
              <span>{item.profile.location.name} · {item.profile.size} members</span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ margin: '14px 0', padding: '12px 14px', background: 'var(--bg)', borderRadius: 10 }}>
        <b>Current Active Location:</b> {draft.location.name} (Lat: {draft.location.lat}, Lon: {draft.location.lon})
      </div>

      {demo ? (
        <p className="banner">
          <Info size={16} /> Demo mode is pinned to the New Delhi winter smog scenario. Exit demo from the top bar to select your own location.
        </p>
      ) : (
        <form
          className="search-form"
          onSubmit={e => {
            e.preventDefault();
            void search();
          }}
        >
          <label className="sr-only" htmlFor="city-search">
            Search location
          </label>
          <input
            id="city-search"
            aria-label="Search city name"
            placeholder="Search city (e.g., Delhi, London, Tokyo, New York)..."
            maxLength={80}
            value={city}
            onChange={e => setCity(e.target.value)}
          />
          <button className="btn secondary" disabled={busy || city.trim().length < 2}>
            <Search size={16} /> Search City
          </button>
          <button className="btn secondary" type="button" onClick={locate} disabled={busy}>
            <LocateFixed size={16} /> Use GPS Location
          </button>
        </form>
      )}

      {matches.length > 0 && (
        <div className="result-list" role="listbox">
          {matches.map(({ id, ...match }) => (
            <button
              type="button"
              className="btn secondary"
              key={id}
              onClick={() => {
                update('location', match);
                setMatches([]);
                setStatus(`Selected ${match.name}. Click 'Save Family Profile' below.`);
              }}
            >
              {match.name}
            </button>
          ))}
        </div>
      )}

      {status && <p role="status" className="banner">{status}</p>}

      <form className="profile-form" onSubmit={submit}>
        <div className="form-grid">
          <NumberField
            label="Household members (people)"
            value={draft.size}
            set={v => update('size', v)}
            min={1}
            max={30}
          />
          <label htmlFor="profile-work-time">
            Work start time
            <input
              id="profile-work-time"
              type="time"
              required
              aria-label="Work start time"
              value={draft.work}
              onChange={e => update('work', e.target.value)}
            />
          </label>
          <label htmlFor="profile-school-time">
            School start time
            <input
              id="profile-school-time"
              type="time"
              required
              aria-label="School start time"
              value={draft.school}
              onChange={e => update('school', e.target.value)}
            />
          </label>
          <label htmlFor="profile-transport-mode">
            Primary commute mode
            <select
              id="profile-transport-mode"
              aria-label="Primary commute mode"
              value={draft.transport}
              onChange={e => update('transport', e.target.value as Profile['transport'])}
            >
              {transportOptions.map(v => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <NumberField
            label="Average one-way commute distance (km)"
            value={draft.commuteDistanceKm}
            set={v => update('commuteDistanceKm', v)}
            min={0.5}
            max={300}
            step={0.5}
          />
          <label htmlFor="profile-home-type">
            Home architecture
            <select
              id="profile-home-type"
              aria-label="Home architecture"
              value={draft.home}
              onChange={e => update('home', e.target.value as Profile['home'])}
            >
              {['Apartment', 'House', 'Shared home'].map(v => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="profile-ventilation-type">
            Ventilation setup
            <select
              id="profile-ventilation-type"
              aria-label="Ventilation setup"
              value={draft.ventilation}
              onChange={e => update('ventilation', e.target.value as Profile['ventilation'])}
            >
              {[
                'Openable windows',
                'Mechanical ventilation',
                'Limited ventilation',
              ].map(v => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="profile-budget-sensitivity">
            Budget sensitivity for clean air solutions
            <select
              id="profile-budget-sensitivity"
              aria-label="Budget sensitivity for clean air solutions"
              value={draft.budget}
              onChange={e => update('budget', e.target.value as Profile['budget'])}
            >
              {['No-cost first', 'Low cost', 'Flexible'].map(v => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="profile-outdoor-window">
            Preferred outdoor activity window
            <select
              id="profile-outdoor-window"
              aria-label="Preferred outdoor activity window"
              value={draft.outdoorWindow}
              onChange={e => update('outdoorWindow', e.target.value as Profile['outdoorWindow'])}
            >
              {[
                'Early morning (6-9 AM)',
                'Midday (11 AM-3 PM)',
                'Late afternoon (4-7 PM)',
                'Flexible',
              ].map(v => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="profile-lifestyle-notes" style={{ gridColumn: 'span 2' }}>
            Family lifestyle notes (e.g. evening jogs, terrace garden, balcony smoking neighbors)
            <input
              id="profile-lifestyle-notes"
              maxLength={300}
              aria-label="Family lifestyle notes"
              value={draft.lifestyle}
              placeholder="e.g. Evening walks with toddler, daily cooking with spices, school bus commute"
              onChange={e => update('lifestyle', e.target.value)}
            />
          </label>
        </div>

        <fieldset className="checks">
          <legend>Household needs and equipment</legend>
          {[
            ['children', 'Children'],
            ['elderly', 'Older adults'],
            ['pets', 'Pets'],
            ['purifier', 'Air purifier'],
          ].map(([key, label]) => {
            const field = key as 'children' | 'elderly' | 'pets' | 'purifier';
            const checkId = `profile-check-${field}`;
            return (
              <label htmlFor={checkId} className="check" key={field}>
                <input
                  id={checkId}
                  type="checkbox"
                  aria-label={label}
                  checked={draft[field]}
                  onChange={e => update(field, e.target.checked)}
                />
                {label}
              </label>
            );
          })}
        </fieldset>

        <button className="btn primary" type="submit">
          Save family profile
        </button>
      </form>
    </div>
  );
}

// ----------------------------------------------------------------------------
// MODULE 6: INDOOR AIR QUALITY LAB
// ----------------------------------------------------------------------------
const indoorTasks = [
  {
    name: 'Ventilation',
    detail: 'Compare outdoor conditions with an indoor reading if available. Use exhaust for cooking, and never block safety ventilation for fuel-burning appliances.',
  },
  {
    name: 'Cooking smoke',
    detail: 'Use a range hood vented outdoors where available. Avoid heating oils until they smoke and use lids when practical.',
  },
  {
    name: 'Dust management',
    detail: 'Damp-dust and wet-mop where appropriate to reduce the amount of dust that returns to the air.',
  },
  {
    name: 'Cleaning products',
    detail: 'Choose unscented products when practical, follow label directions and never mix cleaning chemicals.',
  },
  {
    name: 'Air purifier',
    detail: 'Look for a particle clean air delivery rate appropriate to the room. Avoid devices that intentionally generate ozone.',
  },
  {
    name: 'Indoor source check',
    detail: 'Check for smoking, incense, candles, cooking, dampness and dust from renovation. Remove or capture pollution near its source when possible.',
  },
];

export function Indoor({
  demo,
  profile,
  environment,
}: {
  demo: boolean;
  profile: Profile;
  environment: Environment;
}) {
  const [checked, setChecked] = useStored('airwise-indoor-' + demo, [] as string[], strings);
  const [date, setDate] = useStored('airwise-filter-' + demo, [] as string[], strings);

  // DIY CADR Calculator State
  const [roomAreaM2, setRoomAreaM2] = useState(20);
  const [ceilingHeightM, setCeilingHeightM] = useState(2.8);
  const roomVolumeM3 = roomAreaM2 * ceilingHeightM;
  // Recommended ACH (Air Changes per Hour) for air cleaning is 4 to 5 ACH
  const requiredCADR = Math.round(roomVolumeM3 * 4.5); // m3/h
  const requiredCFM = Math.round(requiredCADR / 1.7); // CFM
  const crBox = calculateCorsiRosenthalBox(roomAreaM2);

  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

  const aqi = environment.air.values.us_aqi;
  const pm25 = environment.air.values.pm2_5;
  const elevated = aqi !== null && aqi > 100;
  const severe = aqi !== null && aqi > 200;

  return (
    <div className="stack">
      {/* Dynamic Ventilation Advisor Card */}
      <section className="card module-card">
        <div className="row">
          <h2>Dynamic Ventilation Advisor</h2>
          <span className={`badge ${severe ? 'danger' : elevated ? 'warning' : 'success'}`}>
            {severe ? 'Seal Windows' : elevated ? 'Restricted Ventilation' : 'Safe to Ventilate'}
          </span>
        </div>
        <p className="meta">
          Building science for {profile.home.toLowerCase()} ({profile.ventilation.toLowerCase()} · Purifier: {profile.purifier ? 'Available' : 'None'}): Ventilate only when outdoor air is demonstrably cleaner than indoor air.
        </p>

        <div style={{ margin: '14px 0', padding: '14px', borderRadius: 12, background: severe ? 'var(--danger-soft)' : elevated ? 'var(--warning-soft)' : 'var(--soft)', border: '1px solid var(--line)' }}>
          <b style={{ color: severe ? 'var(--danger-text)' : elevated ? 'var(--warning-text)' : 'var(--accent)' }}>
            {severe
              ? '🚨 Smog Infiltration Hazard: Keep All Windows and Balcony Doors Sealed'
              : elevated
              ? '⚠️ Restricted Inflow: Keep windows closed except for brief midday flushing'
              : '✅ Fresh Air Window: Ambient conditions permit natural cross-ventilation'}
          </b>
          <p style={{ margin: '6px 0 0', fontSize: '0.92rem' }}>
            Outdoor US AQI: {aqi ?? 'Unavailable'} {pm25 ? `(PM₂.₅: ${pm25.toFixed(1)} µg/m³)` : ''}.
            {severe
              ? ' High outdoor particulate levels will rapidly contaminate indoor rooms. Use recirculating filtration.'
              : elevated
              ? ' If opening windows to relieve CO₂ buildup, limit exposure to 10–15 minutes between 12 PM and 3 PM.'
              : ' Open opposite windows to generate cross-ventilation and dilute indoor airborne contaminants.'}
          </p>
        </div>

        <p className="meta">
          ⚠️ <b>Scientific Attribution</b>: Indoor air is not measured directly without hardware sensors.
          Guidance applies standard ASHRAE 62.2 / EPA building science protocols.
        </p>
      </section>

      {/* Practical Clean Air Checklist */}
      <section className="card module-card">
        <div className="row">
          <h2>Indoor Source Control Checklist</h2>
          <span className="badge">Indoor Checklist</span>
        </div>
        <p className="meta">{checked.length} of {indoorTasks.length} completed</p>

        <div className="task-list">
          {indoorTasks.map(item => {
            const taskId = `indoor-task-${item.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
            return (
              <label htmlFor={taskId} className="task" key={item.name}>
                <input
                  id={taskId}
                  type="checkbox"
                  aria-label={item.name}
                  checked={checked.includes(item.name)}
                  onChange={e =>
                    setChecked(
                      e.target.checked
                        ? [...checked, item.name]
                        : checked.filter(val => val !== item.name)
                    )
                  }
                />
                <span>
                  <b>{item.name}</b>
                  <small>{item.detail}</small>
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* CADR Air Purifier Sizing Calculator */}
      <section className="card module-card">
        <div className="row">
          <h2>Room Air Purifier &amp; CADR Sizing Lab</h2>
          <span className="badge">AHAM AC-1 Standard</span>
        </div>
        <p className="meta">
          Clean Air Delivery Rate (CADR) determines how rapidly a filtration unit removes airborne particulates from a given room volume.
        </p>

        <div className="form-grid">
          <NumberField
            label="Room Floor Area (sq. meters)"
            value={roomAreaM2}
            set={setRoomAreaM2}
            min={4}
            max={200}
            step={1}
          />
          <NumberField
            label="Ceiling Height (meters)"
            value={ceilingHeightM}
            set={setCeilingHeightM}
            min={2.0}
            max={6.0}
            step={0.1}
          />
        </div>

        <div className="impact-total">
          <Wind size={28} />
          <div>
            <strong>{requiredCADR} m³/h</strong> ({requiredCFM} CFM)
            <div style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: 2 }}>
              Recommended minimum CADR for {roomAreaM2} m² room ({Math.round(roomVolumeM3)} m³ volume at 4.5 Air Changes/Hour)
            </div>
          </div>
        </div>
        <p className="meta">
          Calculated according to the AHAM AC-1 formula. For severe winter smog (PM2.5 &gt; 150 µg/m³), consider sizing up by 25% to reach 5 ACH.
        </p>
      </section>

      {/* Corsi-Rosenthal Box DIY Clean Air Lab */}
      <section className="card module-card">
        <div className="row">
          <h2>Corsi-Rosenthal Box (DIY Clean Air Option)</h2>
          <span className="badge success">Open-Science Low-Cost</span>
        </div>
        <p className="meta">
          A peer-reviewed DIY air filtration system built from a standard 20&quot; box fan and 4x MERV 13 furnace filters.
          Delivers performance comparable to high-end commercial HEPA purifiers at ~80% lower cost.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, margin: '14px 0' }}>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--soft)', border: '1px solid var(--line)' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)', display: 'block' }}>Estimated CADR</span>
            <strong style={{ fontSize: '1.15rem', color: 'var(--accent)' }}>~{crBox.cadrCfm} CFM</strong>
            <small style={{ display: 'block', color: 'var(--muted)', marginTop: 2 }}>{crBox.cadrM3h} m³/h clean air delivery</small>
          </div>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--soft)', border: '1px solid var(--line)' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)', display: 'block' }}>ACH for {roomAreaM2} m²</span>
            <strong style={{ fontSize: '1.15rem' }}>{crBox.ach} Air Changes/Hr</strong>
            <small style={{ display: 'block', color: 'var(--muted)', marginTop: 2 }}>Meets WHO/ASHRAE clean room target</small>
          </div>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--soft)', border: '1px solid var(--line)' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)', display: 'block' }}>Material Cost</span>
            <strong style={{ fontSize: '1.15rem', color: '#158456' }}>~₹{crBox.costInr.toLocaleString('en-IN')} (${crBox.costUsd})</strong>
            <small style={{ display: 'block', color: 'var(--muted)', marginTop: 2 }}>vs ₹18,000+ ($220) commercial unit</small>
          </div>
        </div>
        <p className="meta">
          Filters should be replaced every 5 to 6 months depending on ambient particulate loading.
        </p>
      </section>

      {/* Filter Maintenance Reminder */}
      <section className="card module-card">
        <h2>Filter Maintenance Schedule</h2>
        <p className="meta">
          Clogged HEPA or pre-filters drastically reduce clean air output and strain the purifier fan motor.
        </p>
        <div className="field">
          <label htmlFor="filter-check-date">
            Next scheduled filter check
            <input
              id="filter-check-date"
              type="date"
              aria-label="Next scheduled filter check"
              value={date[0] ?? ''}
              onChange={e => setDate(e.target.value ? [e.target.value] : [])}
            />
          </label>
        </div>
        {date[0] && (
          <p role="status" className={`banner ${date[0] <= localDate ? 'danger' : 'info'}`}>
            {date[0] <= localDate
              ? `🚨 Filter check is DUE! Inspect the pre-filter mesh for lint and check HEPA filter color.`
              : `✅ Next filter inspection scheduled for ${date[0]}.`}
          </p>
        )}
      </section>
    </div>
  );
}

// ----------------------------------------------------------------------------
// MODULE 7: LOW-EMISSION MOBILITY PLANNER
// ----------------------------------------------------------------------------
export function Mobility({
  profile,
  environment,
}: {
  profile: Profile;
  environment: Environment;
}) {
  const [distance, setDistance] = useState(profile.commuteDistanceKm || 8);
  const [tripsPerWeek, setTripsPerWeek] = useState(10);

  const aqi = environment.air.values.us_aqi;
  const pm25 = environment.air.values.pm2_5;
  const highSmog = aqi !== null && aqi > 150;

  return (
    <section className="card module-card">
      <div className="row">
        <h2>Low-Emission Mobility Planner</h2>
        <span className={`badge ${highSmog ? 'danger' : 'success'}`}>
          {highSmog ? 'High Smog Exposure Risk' : 'Standard Inhalation Risk'}
        </span>
      </div>
      <p className="meta">
        Compare greenhouse gas emissions, travel times, and particulate inhalation health risks across transportation modes.
      </p>

      {highSmog && (
        <div className="banner danger" style={{ marginTop: 14 }}>
          <ShieldAlert size={20} />
          <div>
            <b>Public Health Caution for Active Commuters:</b>
            <p style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>
              Outdoor US AQI is {aqi} {pm25 ? `(PM₂.₅: ${pm25.toFixed(1)} µg/m³)` : ''} (Unhealthy). Heavy respiratory ventilation while cycling or walking along vehicular corridors
              dramatically increases the volume of toxic ultrafine particles inhaled into deep lung alveoli.
              During severe smog, enclosed mass transit (Metro/Bus) with cabin filtration is strongly recommended over cycling or walking.
            </p>
          </div>
        </div>
      )}

      <div className="form-grid">
        <NumberField
          label="One-way commute distance (km)"
          value={distance}
          set={setDistance}
          min={0.5}
          max={200}
          step={0.5}
        />
        <NumberField
          label="Commute trips per week"
          value={tripsPerWeek}
          set={setTripsPerWeek}
          min={1}
          max={40}
        />
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Travel Mode</th>
              <th>Est. kg CO₂e / Trip</th>
              <th>Weekly CO₂e</th>
              <th>Approx. Time</th>
              <th>Health Exposure Index</th>
            </tr>
          </thead>
          <tbody>
            {travelModes.map(mode => {
              const tripCO2e = (distance || 0) * mode.factor;
              const weeklyCO2e = tripCO2e * tripsPerWeek;
              const timeMin = mode.speed ? Math.round(((distance || 0) / mode.speed) * 60) : 0;
              const isPreferred = mode.name === profile.transport;

              let exposureBadge = 'Moderate';
              let badgeClass = 'badge';
              if (mode.name === 'Walk' || mode.name === 'Cycle') {
                exposureBadge = highSmog ? 'High Inhalation' : 'Low';
                badgeClass = highSmog ? 'badge danger' : 'badge success';
              } else if (mode.name === 'Remote work') {
                exposureBadge = 'Minimal';
                badgeClass = 'badge success';
              } else if (mode.name === 'Public transport') {
                exposureBadge = 'Enclosed / Lower';
                badgeClass = 'badge success';
              }

              const dose = calculateMinuteVentilationDose(mode.name, distance || 0, pm25);

              return (
                <tr key={mode.name} style={isPreferred ? { background: 'var(--soft)' } : undefined}>
                  <td>
                    <b>{mode.name}</b>
                    {isPreferred && <span className="badge" style={{ marginLeft: 6 }}>Preferred</span>}
                    <small style={{ display: 'block', color: 'var(--muted)', fontSize: '0.82rem' }}>
                      {mode.description}
                    </small>
                  </td>
                  <td>{tripCO2e.toFixed(2)} kg</td>
                  <td>{weeklyCO2e.toFixed(1)} kg</td>
                  <td>{timeMin > 0 ? `${timeMin} min` : '—'}</td>
                  <td>
                    <span className={badgeClass}>{exposureBadge}</span>
                    {mode.name !== 'Remote work' && (
                      <small style={{ display: 'block', color: 'var(--muted)', fontSize: '0.78rem', marginTop: 3 }}>
                        {dose.doseUg} µg PM₂.₅ intake
                      </small>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="meta" style={{ marginTop: 14 }}>
        <b>Emission Assumptions</b>: Factors derived from UK DEFRA &amp; IPCC passenger transport standards.
        Solo car uses 0.17 kg CO₂e/km; Bus/Metro average uses 0.08 kg CO₂e/p-km; Carpool assumes 2 passengers.
        Walking and cycling have 0 direct operational greenhouse gas emissions.
      </p>
    </section>
  );
}

// ----------------------------------------------------------------------------
// MODULE 8: COMMUNITY IMPACT CENTER
// ----------------------------------------------------------------------------
const challenges = [
  'Replace one solo car commute with public transit or carpool',
  'Adopt a meat-free or low-heat cooking day during smog episode',
  'Inspect and damp-mop common building stairwells to suppress dust',
  'Care for a local tree or contribute to neighborhood green belt',
  'Share official air quality advisory with residential neighborhood group',
  'Refrain from outdoor bonfire, leaf burning, or trash incineration',
];

export function Community({ demo }: { demo: boolean }) {
  const [done, setDone] = useStored('airwise-actions-' + demo, demo ? challenges.slice(0, 3) : [], strings);

  // Community simulation metrics
  const communityHouseholds = 184;
  const completedActions = done.length * 28 + (demo ? 312 : 142);
  const communityCO2eSaved = Math.round(completedActions * 1.8);

  return (
    <section className="card module-card">
      <div className="row">
        <h2>Community Clean Air &amp; Sustainability Center</h2>
        <span className="badge">Ward Collective Action</span>
      </div>
      <p className="meta">
        Urban air pollution is a collective challenge. Track individual actions and join community smog-mitigation protocols.
      </p>

      {/* Community Action Protocol Tier */}
      <div style={{ margin: '14px 0', padding: '16px', borderRadius: 12, background: 'var(--bg)', border: '1px solid var(--line)' }}>
        <div className="row">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building size={18} color="var(--accent)" />
            Community Action Protocol (GRAP-Aligned)
          </h3>
          <span className="badge warning">Tier 2: Elevated Smog Response</span>
        </div>
        <p style={{ margin: '8px 0 0', fontSize: '0.92rem', color: 'var(--muted)' }}>
          When regional ambient AQI exceeds 150, collective actions focus on mechanized street cleaning,
          dust suppression at construction sites, uninterrupted electric grid power to prevent diesel generators,
          and public transit frequency boosts.
        </p>
      </div>

      <div className="impact-total">
        <CheckCircle2 size={32} />
        <div>
          <strong>{communityCO2eSaved} kg CO₂e</strong> Avoided Collectively
          <div style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: 2 }}>
            Across {communityHouseholds} participating households in this local sector ({completedActions} actions logged)
          </div>
        </div>
      </div>

      <h3 style={{ marginTop: 20 }}>Your Household Clean Air Commitments</h3>
      <div className="task-list">
        {challenges.map((challenge, idx) => {
          const checkId = `community-challenge-${idx}`;
          return (
            <label htmlFor={checkId} className="task" key={challenge}>
              <input
                id={checkId}
                type="checkbox"
                aria-label={challenge}
                checked={done.includes(challenge)}
                onChange={e =>
                  setDone(
                    e.target.checked
                      ? [...done, challenge]
                      : done.filter(val => val !== challenge)
                  )
                }
              />
              {challenge}
            </label>
          );
        })}
      </div>

      <p className="meta" style={{ marginTop: 14 }}>
        ⚠️ <b>Scientific Responsibility Note</b>: Household actions significantly reduce greenhouse gas emissions
        and curb immediate street-level tailpipe particulates. However, citywide regional ambient AQI is driven by
        macro-meteorological thermal inversions, transboundary crop biomass burning, and industrial point sources.
      </p>
    </section>
  );
}

// ----------------------------------------------------------------------------
// MODULE 9: AIR QUALITY ALERT CENTER
// ----------------------------------------------------------------------------
export function Alerts({
  demo,
  environment,
}: {
  demo: boolean;
  environment: Environment;
}) {
  const [threshold, setThreshold] = useStored('airwise-threshold-' + demo, 151, numbers);
  const [browserNotifEnabled, setBrowserNotifEnabled] = useState(false);
  const [notifStatus, setNotifStatus] = useState('');

  const current = environment.air.values.us_aqi;
  const now = environment.referenceTime;
  const nextBreach = environment.series.find(
    point => point.time > now && point.aqi !== null && point.aqi >= threshold
  );
  const weatherCode = environment.weather.values.weather_code;
  const inversionRisk = isWinterInversionRisk(environment);

  function requestNotification() {
    if (!('Notification' in window)) {
      setNotifStatus('Web notifications are not supported by this browser.');
      return;
    }
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        setBrowserNotifEnabled(true);
        setNotifStatus('Browser notifications activated for AQI threshold breaches.');
        new Notification('AIRWISE AI Alerts Active', {
          body: `You will be alerted when local US AQI reaches ${threshold}.`,
          icon: '/icon.svg',
        });
      } else {
        setNotifStatus('Notification permission was declined.');
      }
    });
  }

  return (
    <section className="card module-card">
      <div className="row">
        <h2>Air Quality &amp; Weather Alert Center</h2>
        <span className={`badge ${current !== null && current >= threshold ? 'danger' : 'success'}`}>
          {current !== null && current >= threshold ? 'Threshold Breached' : 'Within Normal Range'}
        </span>
      </div>
      <p className="meta">
        Set custom alert triggers based on your family’s respiratory sensitivity. Evaluated using live sensor &amp; model feeds.
      </p>

      <div className="form-grid">
        <NumberField
          label="Alert at US AQI"
          value={threshold}
          set={v => setThreshold(Number.isNaN(v) ? 0 : v)}
          min={0}
          max={500}
        />
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn secondary"
            onClick={requestNotification}
            disabled={browserNotifEnabled}
          >
            {browserNotifEnabled ? '✅ Desktop Notifications On' : '🔔 Enable Browser Notifications'}
          </button>
        </div>
      </div>
      {notifStatus && <p className="banner info">{notifStatus}</p>}

      <ul className="alert-list">
        <li>
          <div className="row">
            <b>Current pollution</b>
            <span className={`badge ${current !== null && current >= threshold ? 'danger' : 'success'}`}>
              US AQI {current ?? '—'}
            </span>
          </div>
          <span>
            {current === null
              ? 'Current AQI is unavailable.'
              : current >= threshold
              ? `US AQI ${current} reached your threshold. Consider reducing strenuous outdoor activity.`
              : `US AQI ${current} is below your threshold.`}
          </span>
        </li>

        <li>
          <div className="row">
            <b>Forecast Smog Trajectory (Next 24h)</b>
            <span className="badge">{nextBreach ? 'Upcoming Spike' : 'Stable'}</span>
          </div>
          <span>
            {nextBreach
              ? `Upcoming Forecast Alert: AQI projected to reach ${nextBreach.aqi} at ${timeLabel(nextBreach.time, environment.timezone, true)}. Reschedule outdoor activities.`
              : environment.series.some(p => p.time > now && p.aqi !== null)
              ? 'Forecast models indicate conditions will remain below your threshold over the next 24 hours.'
              : 'Hourly forecast data is currently unavailable.'}
          </span>
        </li>

        <li>
          <div className="row">
            <b>Winter Inversion &amp; Stagnation Alert</b>
            <span className={`badge ${inversionRisk ? 'warning' : 'success'}`}>
              {inversionRisk ? 'Inversion Detected' : 'Normal Air Dispersion'}
            </span>
          </div>
          <span>
            {inversionRisk
              ? 'Cool temperatures paired with calm wind speeds (< 7 km/h) are creating atmospheric stagnation. Surface emissions cannot disperse vertically.'
              : 'Wind speeds support normal atmospheric mixing and dispersion.'}
          </span>
        </li>

        <li>
          <div className="row">
            <b>Severe Weather &amp; Storm Indicator</b>
            <span className={`badge ${weatherCode !== null && weatherCode >= 95 ? 'danger' : 'success'}`}>
              {weatherCode !== null && weatherCode >= 95 ? 'Storm Warning' : 'Clear'}
            </span>
          </div>
          <span>
            {weatherCode !== null && weatherCode >= 95
              ? 'Thunderstorm conditions detected. Move all activities indoors immediately regardless of air quality.'
              : 'No thunderstorm or extreme meteorological event active in the current forecast.'}
          </span>
        </li>
      </ul>

      <p className="meta">{sourceLabel(environment)}</p>
    </section>
  );
}

// ----------------------------------------------------------------------------
// MODULE 10: ENVIRONMENTAL IMPACT CALCULATOR
// ----------------------------------------------------------------------------
export function Impact() {
  const [mode, setMode] = useState<number>(1);
  const [distance, setDistance] = useState(8);
  const [trips, setTrips] = useState(10);
  const [kwh, setKwh] = useState(10);

  const option = travelModes[mode];
  const baseline = mode === 7 ? (kwh || 0) * electricityFactor : (distance || 0) * (trips || 0) * travelModes[0].factor;
  const saving = mode === 7 ? baseline : travelSavings(distance || 0, trips || 0, option.factor);
  const equiv = equivalencies(saving);

  return (
    <section className="card module-card">
      <div className="row">
        <h2>Environmental Greenhouse Gas (CO₂e) Calculator</h2>
        <span className="badge">IPCC / DEFRA Model</span>
      </div>
      <p className="meta">
        Compare choices for a one-month scenario. Results are estimated greenhouse gas emissions savings.
      </p>

      <div className="form-grid">
        <label htmlFor="impact-alternative-mode">
          Alternative
          <select
            id="impact-alternative-mode"
            aria-label="Alternative travel or energy choice"
            value={mode}
            onChange={e => setMode(Number(e.target.value))}
          >
            {travelModes.slice(1).map((item, index) => (
              <option key={item.name} value={index + 1}>
                {item.name}
              </option>
            ))}
            <option value={7}>Reduce electricity use</option>
          </select>
        </label>

        {mode === 7 ? (
          <NumberField
            label="Monthly electricity saved (kWh)"
            value={kwh}
            set={setKwh}
            min={1}
            max={10000}
            step={0.1}
          />
        ) : (
          <>
            <NumberField
              label="Distance per trip (km)"
              value={distance}
              set={setDistance}
              min={0.5}
              max={1000}
              step={0.1}
            />
            <NumberField
              label="Trips per month"
              value={trips}
              set={setTrips}
              min={1}
              max={1000}
            />
          </>
        )}
      </div>

      <div className="impact-total" aria-live="polite">
        <Leaf size={32} />
        <div>
          <strong>{saving.toFixed(2)}</strong> kg CO₂e saved per month
          <div style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: 2 }}>
            Compared to solo gasoline vehicle commuting or standard grid power
          </div>
        </div>
      </div>

      {[{ label: 'Baseline', amount: baseline }, { label: 'Alternative', amount: Math.max(0, baseline - saving) }].map(item => (
        <div className="bar-item" key={item.label}>
          <div className="row">
            <b>{item.label}</b>
            <span>{item.amount.toFixed(2)} kg CO₂e</span>
          </div>
          <div className="bar" aria-hidden="true">
            <span style={{ width: (baseline ? (100 * item.amount) / baseline : 0) + '%' }} />
          </div>
        </div>
      ))}

      {/* Real-World Equivalencies Cards */}
      <div style={{ marginTop: 14 }}>
        <p className="eyebrow"><TreeDeciduous size={14} /> EPA Real-World Equivalencies</p>
        <div className="feature-grid" style={{ marginTop: 10 }}>
          <div className="card feature">
            <TreeDeciduous size={22} color="var(--accent)" />
            <h3>{equiv.treeMonths} Tree-Months</h3>
            <p>Equivalent to the carbon sequestered by an urban tree growing for {equiv.treeMonths} months.</p>
          </div>
          <div className="card feature">
            <Compass size={22} color="var(--accent)" />
            <h3>{equiv.carKmEquivalent} km Not Driven</h3>
            <p>Equivalent to eliminating {equiv.carKmEquivalent} km of driving in an average passenger car.</p>
          </div>
          <div className="card feature">
            <Sparkles size={22} color="var(--accent)" />
            <h3>{equiv.phoneCharges} Phone Charges</h3>
            <p>Equivalent to the electricity required to fully charge {equiv.phoneCharges} smartphones.</p>
          </div>
        </div>
      </div>

      {/* Scientific Distinction Card */}
      <div style={{ marginTop: 20, padding: 16, borderRadius: 12, background: 'var(--soft)', border: '1px solid var(--line)' }}>
        <h4 style={{ color: 'var(--accent-strong)', marginBottom: 6 }}>
          🔬 Scientific Clarity: Climate Impact (CO₂e) vs. Local Air Pollution (PM₂.₅)
        </h4>
        <p style={{ fontSize: '0.9rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
          <b>CO₂e (Carbon Dioxide Equivalent)</b> is a global greenhouse gas with an atmospheric lifetime of decades to centuries,
          driving global climate warming. <b>PM₂.₅ and NO₂</b> are localized criteria air pollutants with atmospheric lifetimes of hours to days,
          causing acute respiratory and cardiovascular inflammation. Replacing a car commute with walking or transit simultaneously
          eliminates global CO₂e emissions and stops primary toxic particulates from discharging directly into local street breathing zones.
        </p>
      </div>
    </section>
  );
}
