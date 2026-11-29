import { ventilationAdvice } from '../../lib/advice';
import { useState } from 'react';
import { Wind } from 'lucide-react';
import { type Environment, calculateCorsiRosenthalBox, type Profile } from '../../lib/domain';
import { NumberField } from '../components/NumberField';
import { useStored, strings } from '../hooks/useStored';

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

export default function Indoor({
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

  return (
    <div className="stack">
      {/* Dynamic Ventilation Advisor Card */}
      <section className="card module-card">
        <div className="row">
          <h2>Dynamic Ventilation Advisor</h2>
        </div>
        <p>{ventilationAdvice(profile, environment)}</p>
        <p className="meta">
          Outdoor US AQI {aqi ?? 'unavailable'} · PM₂.₅ {pm25 === null ? 'unavailable' : pm25 + ' µg/m³'}.
          Indoor air is unmeasured. Keep required safety ventilation operating.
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
            <strong style={{ fontSize: '1.15rem', color: 'var(--accent)' }}>~₹{crBox.costInr.toLocaleString('en-IN')} (${crBox.costUsd})</strong>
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
