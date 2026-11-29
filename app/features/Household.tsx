import { useState, type FormEvent } from 'react';
import { Sparkles } from 'lucide-react';
import {
  householdSensitivity,
  profileSchema,
  sampleProfiles,
  transportOptions,
  type Profile,
} from '../../lib/domain';
import { NumberField } from '../components/NumberField';
import { SelectField } from '../components/SelectField';
import { LocationSearch } from './LocationSearch';

const homeOptions: readonly Profile['home'][] = ['Apartment', 'House', 'Shared home'];
const ventilationOptions: readonly Profile['ventilation'][] = [
  'Openable windows',
  'Mechanical ventilation',
  'Limited ventilation',
];
const budgetOptions: readonly Profile['budget'][] = ['No-cost first', 'Low cost', 'Flexible'];
const outdoorWindowOptions: readonly Profile['outdoorWindow'][] = [
  'Early morning (6-9 AM)',
  'Midday (11 AM-3 PM)',
  'Late afternoon (4-7 PM)',
  'Flexible',
];
const memberFlags: readonly { key: 'children' | 'elderly' | 'pets' | 'purifier'; label: string }[] = [
  { key: 'children', label: 'Children' },
  { key: 'elderly', label: 'Older adults' },
  { key: 'pets', label: 'Pets' },
  { key: 'purifier', label: 'Air purifier' },
];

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
  const [status, setStatus] = useState('');

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setDraft(previous => ({ ...previous, [key]: value }));
  }

  const sensitivity = householdSensitivity(draft);

  function applyPreset(key: string) {
    const preset = sampleProfiles[key];
    if (!preset) return;
    const next = demo ? { ...preset.profile, location: profile.location } : preset.profile;
    setDraft(next);
    save(next);
    setStatus(`Applied preset: ${preset.label}`);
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

      <LocationSearch
        demo={demo}
        onSelect={location => update('location', location)}
        onStatus={setStatus}
      />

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
          <SelectField
            label="Primary commute mode"
            value={draft.transport}
            options={transportOptions}
            onChange={v => update('transport', v)}
          />
          <NumberField
            label="Average one-way commute distance (km)"
            value={draft.commuteDistanceKm}
            set={v => update('commuteDistanceKm', v)}
            min={0.5}
            max={300}
            step={0.5}
          />
          <SelectField
            label="Home architecture"
            value={draft.home}
            options={homeOptions}
            onChange={v => update('home', v)}
          />
          <SelectField
            label="Ventilation setup"
            value={draft.ventilation}
            options={ventilationOptions}
            onChange={v => update('ventilation', v)}
          />
          <SelectField
            label="Budget sensitivity for clean air solutions"
            value={draft.budget}
            options={budgetOptions}
            onChange={v => update('budget', v)}
          />
          <SelectField
            label="Preferred outdoor activity window"
            value={draft.outdoorWindow}
            options={outdoorWindowOptions}
            onChange={v => update('outdoorWindow', v)}
          />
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
          {memberFlags.map(({ key, label }) => {
            const checkId = `profile-check-${key}`;
            return (
              <label htmlFor={checkId} className="check" key={key}>
                <input
                  id={checkId}
                  type="checkbox"
                  aria-label={label}
                  checked={draft[key]}
                  onChange={e => update(key, e.target.checked)}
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
