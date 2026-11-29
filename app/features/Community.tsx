import { CheckCircle2 } from 'lucide-react';
import { travelModes, travelSavings } from '../../lib/impact';
import { useStored, strings } from '../hooks/useStored';

const challenges = [
  'Replace one solo car commute with public transit or carpool',
  'Adopt a meat-free or low-heat cooking day during smog episode',
  'Inspect and damp-mop common building stairwells to suppress dust',
  'Care for a local tree or contribute to neighborhood green belt',
  'Share official air quality advisory with residential neighborhood group',
  'Refrain from outdoor bonfire, leaf burning, or trash incineration',
];

export default function Community({ demo }: { demo: boolean }) {
  const [done, setDone] = useStored('airwise-actions-' + demo, demo ? challenges.slice(0, 3) : [], strings);

  const completedActions = challenges.filter(challenge => done.includes(challenge)).length;
  const exampleHouseholds = 184;
  const exampleSavings = travelSavings(8, exampleHouseholds, travelModes[1].factor);

  return (
    <section className="card module-card">
      <div className="row">
        <h2>Community Clean Air &amp; Sustainability Center</h2>
        <span className="badge">Ward Collective Action</span>
      </div>
      <p className="meta">
        Urban air pollution is a collective challenge. Track individual actions and join community smog-mitigation protocols.
      </p>

      <div className="impact-total" aria-live="polite">
        <CheckCircle2 size={32} aria-hidden="true" />
        <strong>{completedActions} of {challenges.length}</strong> household commitments logged
      </div>
      {demo && (
        <p className="banner">
          Illustrative community goal: if {exampleHouseholds} households each replace one 8 km solo
          car trip with transit, modeled savings total {exampleSavings.toFixed(1)} kg CO₂e.
          The calculation uses the mobility planner’s per-passenger travel factors.
        </p>
      )}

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
        Household commitments are saved in this browser. Citywide AQI depends on many sources and weather conditions.
      </p>
    </section>
  );
}
