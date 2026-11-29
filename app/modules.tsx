'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Bike, CircleCheck, Leaf, LocateFixed, Search } from 'lucide-react';
import { profileSchema, sourceLabel, timeLabel, transportOptions, type Environment, type Location, type Profile } from '../lib/domain';
import { recommendations } from '../lib/advice';
import { electricityFactor, travelModes, travelSavings } from '../lib/impact';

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
  return [value, (next: T) => {
    setValue(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
  }] as const;
}

const numbers = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string');

export function Household({ profile, demo, save }: { profile: Profile; demo: boolean; save: (value: Profile) => void }) {
  const [draft, setDraft] = useState(profile);
  const [city, setCity] = useState('');
  const [matches, setMatches] = useState<(Location & { id: number })[]>([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setDraft(previous => ({ ...previous, [key]: value }));
  }
  async function search() {
    if (busy || city.trim().length < 2) return;
    setBusy(true);
    setMatches([]);
    setStatus('Searching locations…');
    try {
      const response = await fetch('/api/locations?' + new URLSearchParams({ q: city }));
      if (!response.ok) throw new Error();
      const locations = await response.json();
      setMatches(locations);
      setStatus(locations.length ? 'Select a result and save your profile.' : 'No matching cities found.');
    } catch { setStatus('City lookup is unavailable. You can use your device location.'); }
    finally { setBusy(false); }
  }
  function locate() {
    if (!navigator.geolocation) { setStatus('Device location is unavailable in this browser.'); return; }
    setBusy(true);
    setStatus('Waiting for location permission…');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      update('location', { name: 'Device location', lat: coords.latitude, lon: coords.longitude });
      setMatches([]);
      setStatus('Device location selected. Save your profile to use it.');
      setBusy(false);
    }, () => { setStatus('Device location could not be accessed. Choose a city instead.'); setBusy(false); }, { timeout: 9000 });
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const result = profileSchema.safeParse(draft);
    if (!result.success) { setStatus('Check your household size and schedule.'); return; }
    save(result.data);
    setStatus('');
  }
  return <div className="card module-card">
    <h2>Your household</h2><p className="meta">Your profile stays in this browser. The assistant offers a separate option to share it with the configured AI provider.</p>
    <p><b>Selected location</b> · {draft.location.name}</p>
    {demo ? <p className="meta">The demo uses New Delhi. Exit demo to change your location.</p> : <form className="search-form" onSubmit={event => { event.preventDefault(); void search(); }}><label className="sr-only" htmlFor="city">Search city</label><input id="city" placeholder="Search for a city" maxLength={80} value={city} onChange={e => setCity(e.target.value)}/><button className="btn secondary" disabled={busy || city.trim().length < 2}><Search size={17}/> Search</button><button className="btn secondary" type="button" onClick={locate} disabled={busy}><LocateFixed size={17}/> Use device location</button></form>}
    {matches.length > 0 && <div className="result-list">{matches.map(({ id, ...match }) => <button className="btn secondary" key={id} onClick={() => { update('location', match); setMatches([]); setStatus('City selected. Save your profile to use it.'); }}>{match.name}</button>)}</div>}
    {status && <p role="status" className="banner">{status}</p>}
    <form className="profile-form" onSubmit={submit}>
      <div className="form-grid">
        <label>Household size<input type="number" min={1} max={30} required value={Number.isNaN(draft.size) ? '' : draft.size} onChange={e => update('size', e.target.valueAsNumber)}/></label>
        <label>Work starts<input type="time" required value={draft.work} onChange={e => update('work', e.target.value)}/></label>
        <label>School starts<input type="time" required value={draft.school} onChange={e => update('school', e.target.value)}/></label>
        <label>Transportation preference<select value={draft.transport} onChange={e => update('transport', e.target.value as Profile['transport'])}>{transportOptions.map(value => <option key={value}>{value}</option>)}</select></label>
        <label>Home type<select value={draft.home} onChange={e => update('home', e.target.value as Profile['home'])}>{['Apartment', 'House', 'Shared home'].map(value => <option key={value}>{value}</option>)}</select></label>
        <label>Ventilation<select value={draft.ventilation} onChange={e => update('ventilation', e.target.value as Profile['ventilation'])}>{['Openable windows', 'Mechanical ventilation', 'Limited ventilation'].map(value => <option key={value}>{value}</option>)}</select></label>
        <label>Budget<select value={draft.budget} onChange={e => update('budget', e.target.value as Profile['budget'])}>{['No-cost first', 'Low cost', 'Flexible'].map(value => <option key={value}>{value}</option>)}</select></label>
        <label>Lifestyle preferences<input maxLength={300} value={draft.lifestyle} onChange={e => update('lifestyle', e.target.value)}/></label>
      </div>
      <fieldset className="checks"><legend>Household needs and equipment</legend>{[
        ['children', 'Children'], ['elderly', 'Older adults'], ['pets', 'Pets'], ['purifier', 'Air purifier'],
      ].map(([key, label]) => {
        const field = key as 'children' | 'elderly' | 'pets' | 'purifier';
        return <label className="check" key={field}><input type="checkbox" checked={draft[field]} onChange={e => update(field, e.target.checked)}/>{label}</label>;
      })}</fieldset>
      <button className="btn primary" type="submit">Save family profile</button>
    </form>
  </div>;
}

const indoorTasks = [
  { name: 'Ventilation', detail: 'Compare outdoor conditions with an indoor reading if available. Use exhaust for cooking, and never block safety ventilation for fuel-burning appliances.' },
  { name: 'Cooking smoke', detail: 'Use a range hood vented outdoors where available. Avoid heating oils until they smoke and use lids when practical.' },
  { name: 'Dust management', detail: 'Damp-dust and wet-mop where appropriate to reduce the amount of dust that returns to the air.' },
  { name: 'Cleaning products', detail: 'Choose unscented products when practical, follow label directions and never mix cleaning chemicals.' },
  { name: 'Air purifier', detail: 'Look for a particle clean air delivery rate appropriate to the room. Avoid devices that intentionally generate ozone.' },
  { name: 'Indoor source check', detail: 'Check for smoking, incense, candles, cooking, dampness and dust from renovation. Remove or capture pollution near its source when possible.' },
];

export function Indoor({ demo, profile, environment }: { demo: boolean; profile: Profile; environment: Environment }) {
  const [checked, setChecked] = useStored('airwise-indoor-' + demo, [] as string[], strings);
  const [date, setDate] = useStored('airwise-filter-' + demo, [] as string[], strings);
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const ventilation = recommendations(profile, environment).actions[2];
  return <div className="stack">
    <section className="card module-card"><h2>Indoor air checklist</h2><p>Indoor air is unmeasured. Use this checklist to identify and manage common sources.</p><p className="banner">{ventilation.action}</p><p className="meta">{checked.length} of {indoorTasks.length} completed</p>
      <div className="task-list">{indoorTasks.map(item => <label className="task" key={item.name}><input type="checkbox" checked={checked.includes(item.name)} onChange={e => setChecked(e.target.checked ? [...checked, item.name] : checked.filter(value => value !== item.name))}/><span><b>{item.name}</b><small>{item.detail}</small></span></label>)}</div>
    </section>
    <section className="card module-card"><h2>Filter maintenance reminder</h2><p>Use the recommended interval in your purifier or HVAC manual. The due date is displayed here when you open the lab.</p><label className="field">Next filter check<input type="date" value={date[0] ?? ''} onChange={e => setDate(e.target.value ? [e.target.value] : [])}/></label>{date[0] && <p role="status">{date[0] <= localDate ? 'Your filter check is due.' : 'Filter check due ' + date[0] + '.'}</p>}</section>
  </div>;
}

function NumberField({ label, value, set, max, step = 1 }: { label: string; value: number; set: (value: number) => void; max: number; step?: number }) {
  return <label>{label}<input type="number" min={0} max={max} step={step} value={Number.isNaN(value) ? '' : value} onChange={event => {
    const input = event.currentTarget;
    set(input.validity.valid ? input.valueAsNumber : Math.min(max, Math.max(0, input.valueAsNumber)));
  }}/></label>;
}

export function Mobility({ profile, environment }: { profile: Profile; environment: Environment }) {
  const [distance, setDistance] = useState(8);
  const commute = recommendations(profile, environment).actions[1];
  const outdoor = recommendations(profile, environment).actions[0];
  return <section className="card module-card"><h2>Compare a one-way commute</h2><p>{commute.action}</p><p className="banner"><Bike size={18}/>{outdoor.action}</p><p className="meta">{commute.basis}</p><div className="form-grid"><NumberField label="One-way distance (km)" value={distance} set={setDistance} max={1000} step={0.1}/></div>
    <div className="table-scroll"><table><thead><tr><th>Travel option</th><th>Estimated kg CO₂e</th><th>Approx. minutes</th></tr></thead><tbody>{travelModes.map(mode => <tr key={mode.name}><td>{mode.name}{mode.name === profile.transport && ' · Preferred'}</td><td>{((distance || 0) * mode.factor).toFixed(2)}</td><td>{mode.speed ? Math.round((distance || 0) / mode.speed * 60) : '—'}</td></tr>)}</tbody></table></div>
    <p className="meta">Time uses illustrative constant speeds and excludes waiting, traffic and routing. Emission factors are scenario assumptions per passenger-km. Carpool assumes two occupants. Walking, cycling and remote work use zero direct trip emissions.</p>
  </section>;
}

const challenges = ['Replace a solo car commute with transit', 'Share a commute with a neighbor', 'Avoid a disposable purchase', 'Care for a local tree', 'Share an air-quality advisory'];

export function Community({ demo }: { demo: boolean }) {
  const [done, setDone] = useStored('airwise-actions-' + demo, demo ? challenges.slice(0, 2) : [], strings);
  const transit = done.includes(challenges[0]) ? travelSavings(8, 1, travelModes[1].factor) : 0;
  const carpool = done.includes(challenges[1]) ? travelSavings(8, 1, travelModes[2].factor) : 0;
  return <section className="card module-card"><h2>Household and community challenges</h2><p>{demo ? 'Sample household activity. Try completing another challenge.' : 'Log actions you or your household complete. This activity is saved on this browser.'}</p>
    <div className="impact-total"><CircleCheck/><div><strong>{done.length}</strong> of {challenges.length} actions completed</div></div>
    <div className="task-list">{challenges.map(challenge => <label className="task" key={challenge}><input type="checkbox" checked={done.includes(challenge)} onChange={e => setDone(e.target.checked ? [...done, challenge] : done.filter(value => value !== challenge))}/>{challenge}</label>)}</div>
    <p className="banner"><Leaf size={18}/>{(transit + carpool).toFixed(2)} kg CO₂e in estimated combined travel savings</p><p className="meta">Each checked travel action represents one traveler replacing one 8 km solo car trip. The calculation uses 0.17 kg CO₂e per km for a solo car, 0.08 for transit and 0.085 for a shared car. Other actions are counted separately.</p>
  </section>;
}

export function Alerts({ demo, environment }: { demo: boolean; environment: Environment }) {
  const [threshold, setThreshold] = useStored('airwise-threshold-' + demo, 151, numbers);
  const current = environment.air.values.us_aqi;
  const now = environment.referenceTime;
  const next = environment.series.find(point => point.time > now && point.aqi !== null && point.aqi >= threshold);
  const code = environment.weather.values.weather_code;
  return <section className="card module-card"><h2>Air and weather alerts</h2><p>Alerts update from the dashboard while the workspace is open.</p><div className="form-grid"><NumberField label="Alert at US AQI" value={threshold} set={value => { if (Number.isNaN(value)) setThreshold(0); else setThreshold(value); }} max={500}/></div>
    <ul className="alert-list">
      <li><b>Current pollution</b><span>{current === null ? 'Current AQI is unavailable.' : current >= threshold ? `US AQI ${current} reached your threshold. Consider reducing strenuous outdoor activity.` : `US AQI ${current} is below your threshold.`}</span></li>
      <li><b>Forecast</b><span>{next ? `US AQI ${next.aqi} at ${timeLabel(next.time, environment.timezone, true)} reaches your threshold. Review outdoor plans.` : environment.series.some(point => point.time > now && point.aqi !== null) ? 'Available forecast values remain below your threshold.' : 'Forecast AQI is unavailable.'}</span></li>
      <li><b>Weather</b><span>{code === null ? 'Weather status unavailable.' : code >= 95 ? 'A thunderstorm is indicated. Move outdoor activity indoors and check your local weather authority.' : 'Current thunderstorm indicator is clear. Consult local official warnings for severe weather.'}</span></li>
    </ul><p className="meta">{sourceLabel(environment)}</p>
  </section>;
}

export function Impact() {
  const [mode, setMode] = useState<number>(1);
  const [distance, setDistance] = useState(8);
  const [trips, setTrips] = useState(10);
  const [kwh, setKwh] = useState(10);
  const option = travelModes[mode];
  const baseline = mode === 7 ? (kwh || 0) * electricityFactor : (distance || 0) * (trips || 0) * travelModes[0].factor;
  const saving = mode === 7 ? baseline : travelSavings(distance || 0, trips || 0, option.factor);
  return <section className="card module-card"><h2>Estimate avoided emissions</h2><p>Compare choices for a one-month scenario. Results are estimated greenhouse gas emissions savings.</p>
    <div className="form-grid"><label>Alternative<select value={mode} onChange={e => setMode(Number(e.target.value))}>{travelModes.slice(1).map((item, index) => <option key={item.name} value={index + 1}>{item.name}</option>)}<option value={7}>Reduce electricity use</option></select></label>
      {mode === 7 ? <NumberField label="Monthly electricity saved (kWh)" value={kwh} set={setKwh} max={10000} step={0.1}/> : <>
        <NumberField label="Distance per trip (km)" value={distance} set={setDistance} max={1000} step={0.1}/><NumberField label="Trips per month" value={trips} set={setTrips} max={1000}/>
      </>}
    </div>
    <div className="impact-total" aria-live="polite"><Leaf/><div><strong>{saving.toFixed(2)}</strong> kg CO₂e saved per month</div></div>
    {[{ label: 'Baseline', amount: baseline }, { label: 'Alternative', amount: Math.max(0, baseline - saving) }].map(item => <div className="bar-item" key={item.label}><div className="row"><b>{item.label}</b><span>{item.amount.toFixed(2)} kg CO₂e</span></div><div className="bar" aria-hidden="true"><span style={{ width: (baseline ? 100 * item.amount / baseline : 0) + '%' }}/></div></div>)}
    <p className="meta">{mode === 7 ? `Calculation: kWh avoided × ${electricityFactor} kg CO₂e per kWh, an illustrative grid factor. Actual intensity varies by grid and time.` : `Calculation: km per trip × trips × (${travelModes[0].factor} − ${option.factor}) kg CO₂e per passenger-km. These are illustrative factors. Actual emissions depend on vehicle, occupancy and energy supply.`}</p>
    <p className="meta">Local particulate concentrations and citywide AQI depend on many sources and weather conditions.</p>
  </section>;
}
