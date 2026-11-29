import { Clock, Printer } from 'lucide-react';
import { type Environment, type Profile } from '../../lib/domain';
import { recommendations } from '../../lib/advice';

export default function RoutineView({
  profile,
  environment,
  setNotice,
}: {
  profile: Profile;
  environment: Environment;
  setNotice: (val: string) => void;
}) {
  const result = recommendations(profile, environment);

  function printRoutine() {
    window.print();
    setNotice('Routine print dialog opened.');
  }

  return (
    <div>
      <div className="row" style={{ marginBottom: 16 }}>
        <div>
          <h2>Chronological Daily Routine &amp; Smog Protocol</h2>
          <p className="meta">
            Synchronized with diurnal winter smog cycles, thermal boundary forecasts, and your household schedule.
          </p>
        </div>
        <button className="btn secondary compact" onClick={printRoutine}>
          <Printer size={16} /> Print / Save Routine
        </button>
      </div>

      <div className="routine">
        {result.actions.map((item, index) => (
          <article className="card module-card" key={index}>
            <div className="row">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                <Clock size={16} color="var(--accent)" />
                {item.time} ({item.phase})
              </span>
              <span className={`badge ${item.priority === 'High' ? 'danger' : 'success'}`}>
                {item.priority} Priority
              </span>
            </div>
            <h2 style={{ fontSize: '1.2rem', margin: '10px 0 8px' }}>{item.action}</h2>
            <p>{item.why}</p>
            <p className="meta" style={{ marginTop: 10 }}>
              <b>Scientific Basis:</b> {item.basis} · {item.confidence}
            </p>
            <p className="meta">
              <b>Uncertainty &amp; Boundary:</b> {item.limitation}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
