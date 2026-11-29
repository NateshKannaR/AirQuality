import { useState, type FormEvent } from 'react';
import { LocateFixed, Sparkles, Info, Search } from 'lucide-react';
import {
  profileSchema,
  type Location,
  householdSensitivity,
  sampleProfiles,
  transportOptions,
  type Profile,
} from '../../lib/domain';
import { NumberField } from '../components/NumberField';

export default function Household({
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
      const next = demo ? { ...preset.profile, location: profile.location } : preset.profile;
      setDraft(next);
      save(next);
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
      <div className="section-gap">
        <p className="eyebrow"><Sparkles size={14} aria-hidden="true" /> Quick Scenario Presets</p>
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

      <div className="active-location-box">
        <b>Current Active Location:</b> {draft.location.name} (Lat: {draft.location.lat}, Lon: {draft.location.lon})
      </div>

      {demo ? (
        <p className="banner">
          <Info size={16} aria-hidden="true" /> Demo mode is pinned to the New Delhi winter smog scenario. Exit demo from the top bar to select your own location.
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
          <button className="btn secondary" type="submit" disabled={busy || city.trim().length < 2}>
            <Search size={16} aria-hidden="true" /> Search City
          </button>
          <button className="btn secondary" type="button" onClick={locate} disabled={busy}>
            <LocateFixed size={16} aria-hidden="true" /> Use GPS Location
          </button>
        </form>
      )}

      {matches.length > 0 && (
        <div className="result-list" role="region" aria-label="Matching cities">
          {matches.map(({ id, ...match }) => (
            <button
              type="button"
              className="btn secondary"
              key={id}
              onClick={() => {
                update('location', match);
                setMatches([]);
                setStatus(`Selected ${match.name}. Click 'Save family profile' below.`);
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
          <label htmlFor="profile-lifestyle-notes" className="form-grid-span">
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
