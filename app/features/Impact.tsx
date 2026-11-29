import { useState } from 'react';
import { Leaf, Sparkles, Compass, TreeDeciduous } from 'lucide-react';
import { electricityFactor, equivalencies, travelModes, travelSavings } from '../../lib/impact';
import { NumberField } from '../components/NumberField';

export default function Impact() {
  const [mode, setMode] = useState('Public transport');
  const [distance, setDistance] = useState(8);
  const [trips, setTrips] = useState(10);
  const [kwh, setKwh] = useState(10);

  const option = travelModes.find(item => item.name === mode);
  const baseline = !option ? (kwh || 0) * electricityFactor : (distance || 0) * (trips || 0) * travelModes[0].factor;
  const saving = !option ? baseline : travelSavings(distance || 0, trips || 0, option.factor);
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
            onChange={e => setMode(e.target.value)}
          >
            {travelModes.slice(1).map(item => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
            <option value="electricity">Reduce electricity use</option>
          </select>
        </label>

        {!option ? (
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
          CO₂e expresses the warming impact of greenhouse gases. PM₂.₅ measures airborne particles.
          A change in estimated travel emissions alone cannot determine local air quality or personal exposure.
        </p>
      </div>
    </section>
  );
}
