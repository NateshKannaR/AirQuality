import { useEffect, useRef, useState } from 'react';
import { airQualityAlerts } from '../../lib/alerts';
import { sourceLabel, type Environment } from '../../lib/domain';
import { NumberField } from '../components/NumberField';
import { useStored } from '../hooks/useStored';

function isThreshold(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 500;
}

export default function Alerts({ demo, environment }: { demo: boolean; environment: Environment }) {
  const [threshold, setThreshold] = useStored('airwise-threshold-' + demo, 151, isThreshold);
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState('');
  const wasAbove = useRef(false);
  const current = environment.air.values.us_aqi;

  useEffect(() => {
    if (!enabled || current === null) return;
    const above = current >= threshold;
    if (above && !wasAbove.current) {
      try {
        new Notification(demo ? 'AIRWISE demo air quality alert' : 'AIRWISE air quality alert', {
          body: `US AQI ${current} reached your threshold of ${threshold}.`,
          tag: 'airwise-aqi',
        });
      } catch {
        // Some mobile browsers expose Notification but only allow service-worker delivery.
        queueMicrotask(() => {
          setStatus('Desktop delivery is unavailable. Alerts appear here while this view is open.');
          setEnabled(false);
        });
      }
    }
    wasAbove.current = above;
  }, [current, threshold, enabled, demo]);

  async function toggleNotifications() {
    if (enabled) {
      setEnabled(false);
      setStatus('Desktop alerts disabled.');
      return;
    }
    if (!('Notification' in window)) {
      setStatus('This browser supports in-page alerts only.');
      return;
    }
    try {
      const granted = (await Notification.requestPermission()) === 'granted';
      wasAbove.current = false;
      setEnabled(granted);
      setStatus(granted ? 'Desktop alerts enabled while the alert center is open.' : 'Desktop notification permission was declined.');
    } catch {
      setStatus('This browser could not enable desktop alerts.');
    }
  }

  return (
    <section className="card module-card">
      <h2>Air quality and weather alerts</h2>
      <p>Alerts use available readings while this view is open.</p>
      <div className="form-grid">
        <NumberField label="Alert at US AQI" value={threshold} set={value => setThreshold(isThreshold(value) ? value : 0)} max={500} />
        <button type="button" className="btn secondary" aria-pressed={enabled} onClick={toggleNotifications}>Desktop alerts</button>
      </div>
      <p role="status">{status}</p>
      <ul className="alert-list">
        {airQualityAlerts(environment, threshold).map(alert => (
          <li key={alert.title}>
            <div className="row">
              <b>{alert.title}</b>
              <span className={alert.tone ? 'badge ' + alert.tone : 'badge'}>{alert.label}</span>
            </div>
            <span>{alert.description}</span>
          </li>
        ))}
      </ul>
      <p className="meta">{sourceLabel(environment)}</p>
    </section>
  );
}
