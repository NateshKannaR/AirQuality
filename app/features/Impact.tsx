import { useState } from 'react';
import { Compass, Leaf, Sparkles, TreeDeciduous } from 'lucide-react';
import { equivalencies, monthlyEmissionComparison, travelModes } from '../../lib/impact';
import { NumberField } from '../components/NumberField';

export default function Impact() {
  const [mode, setMode] = useState('Public transport');
  const [distance, setDistance] = useState(8);
  const [trips, setTrips] = useState(10);
  const [kwh, setKwh] = useState(10);

  const comparison = monthlyEmissionComparison(mode, distance, trips, kwh);
  const equiv = equivalencies(comparison.saving);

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

        {comparison.isElectricity ? (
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
        <Leaf size={32} aria-hidden="true" />
        <div>
          <strong>{comparison.saving.toFixed(2)}</strong> kg CO₂e saved per month
          <div className="subnote">
            Compared to solo gasoline vehicle commuting or standard grid power
          </div>
        </div>
      </div>

      {[
        { label: 'Baseline', amount: comparison.baseline },
        { label: 'Alternative', amount: comparison.alternative },
      ].map(item => (
        <div className="bar-item" key={item.label}>
          <div className="row">
            <b>{item.label}</b>
            <span>{item.amount.toFixed(2)} kg CO₂e</span>
          </div>
          <div className="bar" aria-hidden="true">
            <span style={{ width: (comparison.baseline ? (100 * item.amount) / comparison.baseline : 0) + '%' }} />
          </div>
        </div>
      ))}

      {/* Real-World Equivalencies Cards */}
      <div className="section-gap">
        <p className="eyebrow"><TreeDeciduous size={14} aria-hidden="true" /> EPA Real-World Equivalencies</p>
        <div className="feature-grid">
          <div className="card feature">
            <TreeDeciduous size={22} color="var(--accent)" aria-hidden="true" />
            <h3>{equiv.treeMonths} Tree-Months</h3>
            <p>Equivalent to the carbon sequestered by an urban tree growing for {equiv.treeMonths} months.</p>
          </div>
          <div className="card feature">
            <Compass size={22} color="var(--accent)" aria-hidden="true" />
            <h3>{equiv.carKmEquivalent} km Not Driven</h3>
            <p>Equivalent to eliminating {equiv.carKmEquivalent} km of driving in an average passenger car.</p>
          </div>
          <div className="card feature">
            <Sparkles size={22} color="var(--accent)" aria-hidden="true" />
            <h3>{equiv.phoneCharges} Phone Charges</h3>
            <p>Equivalent to the electricity required to fully charge {equiv.phoneCharges} smartphones.</p>
          </div>
        </div>
      </div>

      {/* Scientific Distinction Card */}
      <div className="note-card">
        <h3>Scientific Clarity: Climate Impact (CO₂e) vs. Local Air Pollution (PM₂.₅)</h3>
        <p>
          CO₂e expresses the warming impact of greenhouse gases. PM₂.₅ measures airborne particles.
          A change in estimated travel emissions alone cannot determine local air quality or personal exposure.
        </p>
      </div>
    </section>
  );
}
