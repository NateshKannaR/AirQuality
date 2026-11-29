import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { type Environment, calculateMinuteVentilationDose, type Profile } from '../../lib/domain';
import { travelModes } from '../../lib/impact';
import { NumberField } from '../components/NumberField';

export default function Mobility({
  profile,
  environment,
}: {
  profile: Profile;
  environment: Environment;
}) {
  const [distance, setDistance] = useState(profile.commuteDistanceKm ?? 8);
  const [tripsPerWeek, setTripsPerWeek] = useState(10);

  const safeDistance = Number.isFinite(distance) && distance > 0 ? distance : 0;
  const safeTrips = Number.isFinite(tripsPerWeek) && tripsPerWeek > 0 ? tripsPerWeek : 0;
  const aqi = environment.air.values.us_aqi;
  const pm25 = environment.air.values.pm2_5;
  const highSmog = aqi !== null && aqi > 150;

  return (
    <section className="card module-card">
      <div className="row">
        <h2>Low-Emission Mobility Planner</h2>
        <span className={`badge ${highSmog ? 'danger' : ''}`}>
          {aqi === null ? 'Outdoor AQI unavailable' : highSmog ? 'Elevated outdoor AQI' : 'Outdoor AQI ' + aqi}
        </span>
      </div>
      <p className="meta">
        Compare greenhouse gas emissions, travel times, and particulate inhalation health risks across transportation modes.
      </p>

      {highSmog && (
        <div className="banner danger section-gap">
          <ShieldAlert size={20} aria-hidden="true" />
          <div>
            <b>Public Health Caution for Active Commuters:</b>
            <p className="alert-banner-body">
              Outdoor US AQI is {aqi} {pm25 !== null ? `(PM₂.₅: ${pm25.toFixed(1)} µg/m³)` : ''} (Unhealthy). Heavy respiratory ventilation while cycling or walking along vehicular corridors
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

      <div className="table-scroll" tabIndex={0} role="region" aria-label="Commute modes and PM2.5 exposure comparison table">
        <table>
          <thead>
            <tr>
              <th>Travel Mode</th>
              <th>Est. kg CO₂e / Trip</th>
              <th>Weekly CO₂e</th>
              <th>Approx. Time</th>
              <th>Modeled PM₂.₅ intake</th>
            </tr>
          </thead>
          <tbody>
            {travelModes.map(mode => {
              const tripCO2e = safeDistance * mode.factor;
              const weeklyCO2e = tripCO2e * safeTrips;
              const timeMin = mode.speed ? Math.round((safeDistance / mode.speed) * 60) : 0;
              const isPreferred = mode.name === profile.transport;
              const dose = calculateMinuteVentilationDose(mode.name, safeDistance, pm25);

              return (
                <tr key={mode.name} style={isPreferred ? { background: 'var(--soft)' } : undefined}>
                  <td>
                    <b>{mode.name}</b>
                    {isPreferred && <span className="badge" style={{ marginLeft: 6 }}>Preferred</span>}
                    <small className="table-note">{mode.description}</small>
                  </td>
                  <td>{tripCO2e.toFixed(2)} kg</td>
                  <td>{weeklyCO2e.toFixed(1)} kg</td>
                  <td>{timeMin > 0 ? `${timeMin} min` : '—'}</td>
                  <td>
                    {mode.name === 'Remote work' ? (
                      'No commute'
                    ) : (
                      <small className="table-note">
                        {dose.doseUg === null ? 'Unavailable' : `${dose.doseUg} µg`}
                      </small>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="meta section-gap">
        <b>Emission Assumptions</b>: Factors derived from UK DEFRA &amp; IPCC passenger transport standards.
        Solo car uses 0.17 kg CO₂e/km; Bus/Metro average uses 0.08 kg CO₂e/p-km; Carpool assumes 2 passengers.
        Walking and cycling have 0 direct operational greenhouse gas emissions.
      </p>
    </section>
  );
}
