import {
  aqiCategory,
  sourceLabel,
  timeLabel,
  type Environment,
  type Profile,
} from './domain';

const indoor = /indoor|window|ventilat|purif|cook|dust|filter/i;
const travel = /walk|cycl|commut|travel|transport|carpool/i;
const emergency = /cannot breathe|can.t breathe|difficulty breathing|chest pain|blue lips|severe shortness/i;

export const medicalGuidance =
  'For breathing symptoms or health concerns, contact a qualified healthcare professional. ' +
  'For severe breathing difficulty, chest pain, or blue lips, call your local emergency services immediately (112 in India). ' +
  'Follow your existing care plan and take prescribed medication as directed.';

/**
 * Determines whether a query contains clinical or emergency signals that require deterministic rule guidance.
 * @param question User input text
 * @returns boolean True if query mentions medical diagnosis, medication, or acute breathing distress
 */
export function shouldUseRules(question: string) {
  return (
    /diagnos|asthma|medication|medicine|inhaler|symptom|wheez|hospital|doctor/i.test(question) ||
    emergency.test(question)
  );
}

export type ActionItem = {
  phase: 'Morning' | 'Midday' | 'Evening' | 'Night';
  time: string;
  priority: 'High' | 'Routine';
  action: string;
  why: string;
  basis: string;
  limitation: string;
  confidence: 'Model-informed' | 'Limited';
};

/**
 * Generates structured, deterministic, family-aware daily recommendations and actions based on environmental telemetry.
 * @param profile Family profile and household circumstances
 * @param environment Environmental telemetry and forecasts
 * @param question Optional user query to tailor context
 * @returns Object with action list and comprehensive reply text
 */
export function recommendations(profile: Profile, environment: Environment, question = '') {
  const aqi = environment.air.values.us_aqi;
  const category = aqiCategory(aqi).name;
  const known = category !== 'Unavailable';
  const elevated = known && aqi! > (profile.children || profile.elderly ? 100 : 150);
  const weatherCode = environment.weather.values.weather_code;
  const storm = weatherCode !== null && weatherCode >= 95;
  const context = known ? `US AQI ${aqi} · ${category}` : 'Outdoor AQI is unavailable';

  const forecast = environment.series
    .filter(point => point.time > environment.referenceTime && point.aqi !== null)
    .sort((a, b) => a.aqi! - b.aqi!)[0];

  const household = [
    profile.children && 'children',
    profile.elderly && 'older adults',
    profile.pets && 'pets',
  ]
    .filter(Boolean)
    .join(', ');

  const outdoorAction = storm
    ? 'Move outdoor plans indoors during thunderstorms.'
    : !known
    ? 'Check a trusted local AQI and weather advisory before making outdoor plans.'
    : elevated
    ? 'Move strenuous activities indoors or shorten them and lower their intensity.'
    : 'Consider a shorter outdoor activity if local conditions, weather, and individual needs allow.';

  const ventilation = profile.ventilation === 'Mechanical ventilation'
    ? 'Follow the system’s filtration and outdoor-air settings, and use local advisories when planning adjustments.'
    : !known
    ? 'Check outdoor air conditions before opening windows.'
    : elevated
    ? 'Limit outdoor-air infiltration while outdoor conditions are poor if indoor air is cleaner and it is safe to do so.'
    : 'Consider brief ventilation if outdoor air is cleaner than indoor air and weather and safety permit.';

  const filtration = profile.purifier
    ? 'Run and maintain your purifier according to its manual. Filtration can reduce airborne particles, with results depending on room size and airflow.'
    : profile.budget === 'No-cost first'
    ? 'Start with no-cost steps like avoiding indoor smoke and damp-dusting surfaces.'
    : 'If feasible, compare particle filters sized for the room and budget.';

  const commute = profile.transport === 'Walk' || profile.transport === 'Cycle'
    ? elevated || storm || !known
      ? 'Check whether an enclosed transit option is practical today.'
      : `Consider your preferred option, ${profile.transport.toLowerCase()}, after checking the route and weather.`
    : profile.transport === 'Solo car'
    ? 'Consider bundling trips, carpooling, or switching to transit if practical.'
    : `Consider ${profile.transport.toLowerCase()} when it fits your route and schedule.`;

  const basis = `${context} · ${sourceLabel(environment)}`;
  const limitation =
    environment.mode === 'demo'
      ? 'Illustrative only. Simulated New Delhi data. Check actual conditions before acting.'
      : !known
      ? 'Limited confidence. Current AQI is missing.'
      : 'Model estimates may miss street-level variation. Indoor air is unmeasured.';

  const confidence: ActionItem['confidence'] =
    environment.mode === 'model' && known ? 'Model-informed' : 'Limited';

  const actions: ActionItem[] = [
    {
      phase: 'Morning',
      time: profile.children ? profile.school : profile.work,
      priority: elevated || storm ? 'High' : 'Routine',
      action: outdoorAction,
      why: 'Heavy exertion increases the amount of air you breathe. Shorter or gentler activity can reduce exposure.',
      basis,
      limitation,
      confidence,
    },
    {
      phase: 'Evening',
      time: profile.work,
      priority: 'Routine',
      action: commute,
      why: 'Shared or avoided trips may reduce per-person travel emissions, depending on the vehicle, occupancy and distance.',
      basis,
      limitation,
      confidence,
    },
    {
      phase: 'Midday',
      time: forecast ? timeLabel(forecast.time, environment.timezone) : 'Midday',
      priority: elevated ? 'High' : 'Routine',
      action: ventilation,
      why: forecast
        ? `Lowest available upcoming hourly AQI is ${forecast.aqi}. Recheck outdoor air and weather at that time.`
        : 'Ventilation can dilute indoor pollutants when incoming air is cleaner.',
      basis,
      limitation,
      confidence,
    },
    {
      phase: 'Night',
      time: '18:00',
      priority: 'Routine',
      action: filtration,
      why: `Source control and suitable filtration can reduce indoor particle exposure in your ${profile.home.toLowerCase()}.`,
      basis,
      limitation,
      confidence,
    },
  ];

  const selected = indoor.test(question)
    ? [actions[2], actions[3]]
    : travel.test(question)
    ? [actions[1], actions[0]]
    : /routine|day plan/i.test(question)
    ? actions
    : [actions[0], actions[2], actions[3]];

  const reply = shouldUseRules(question)
    ? medicalGuidance
    : [
        `For ${profile.location.name}: ${basis}.`,
        ...selected.map(item => `${item.time} — ${item.action} ${item.why}`),
        ...(household ? [`Plan around the needs of ${household} in your household.`] : []),
        ...(profile.lifestyle ? [`Check how these suggestions fit your preferences: ${profile.lifestyle}.`] : []),
        limitation,
      ].join('\n\n');

  return { actions, reply };
}
