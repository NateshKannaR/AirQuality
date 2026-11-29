import { z } from 'zod';

export const locationSchema = z.object({
  name: z.string().trim().min(1).max(120),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  admin1: z.string().optional(),
  country: z.string().optional(),
});

export const transportOptions = [
  'Public transport',
  'Walk',
  'Cycle',
  'Carpool',
  'Electric car',
  'Solo car',
  'Remote work',
] as const;

export const profileSchema = z.object({
  location: locationSchema,
  size: z.number().int().min(1).max(30),
  children: z.boolean(),
  elderly: z.boolean(),
  pets: z.boolean(),
  work: z.iso.time({ precision: -1 }),
  school: z.iso.time({ precision: -1 }),
  transport: z.enum(transportOptions),
  home: z.enum(['Apartment', 'House', 'Shared home']),
  ventilation: z.enum(['Openable windows', 'Mechanical ventilation', 'Limited ventilation']),
  purifier: z.boolean(),
  budget: z.enum(['No-cost first', 'Low cost', 'Flexible']),
  lifestyle: z.string().trim().max(300),
  outdoorWindow: z.enum(['Early morning (6-9 AM)', 'Midday (11 AM-3 PM)', 'Late afternoon (4-7 PM)', 'Flexible']).default('Flexible'),
  commuteDistanceKm: z.number().min(0.5).max(300).default(8),
});

export type Location = z.infer<typeof locationSchema>;
export type Profile = z.infer<typeof profileSchema>;

export const defaultProfile: Profile = {
  location: { name: 'New Delhi, India', lat: 28.6139, lon: 77.209, country: 'India', admin1: 'Delhi' },
  size: 4,
  children: true,
  elderly: true,
  pets: false,
  work: '09:00',
  school: '08:00',
  transport: 'Public transport',
  home: 'Apartment',
  ventilation: 'Openable windows',
  purifier: false,
  budget: 'No-cost first',
  lifestyle: 'Evening family walks, home cooking with spices, school bus commute',
  outdoorWindow: 'Late afternoon (4-7 PM)',
  commuteDistanceKm: 8,
};

export const sampleProfiles: Record<string, { label: string; profile: Profile }> = {
  delhi: {
    label: 'Delhi Multi-Gen Family (Winter Smog Scenario)',
    profile: defaultProfile,
  },
  mumbai: {
    label: 'Coastal Urban Commuter (Couple with Pet)',
    profile: {
      location: { name: 'Mumbai, India', lat: 19.076, lon: 72.8777, country: 'India', admin1: 'Maharashtra' },
      size: 2,
      children: false,
      elderly: false,
      pets: true,
      work: '09:30',
      school: '08:30',
      transport: 'Electric car',
      home: 'Apartment',
      ventilation: 'Mechanical ventilation',
      purifier: true,
      budget: 'Flexible',
      lifestyle: 'Dog walking twice daily, indoor gym training',
      outdoorWindow: 'Early morning (6-9 AM)',
      commuteDistanceKm: 14,
    },
  },
  lahore: {
    label: 'Lahore Household with Toddler (Severe Smog)',
    profile: {
      location: { name: 'Lahore, Pakistan', lat: 31.5497, lon: 74.3436, country: 'Pakistan', admin1: 'Punjab' },
      size: 5,
      children: true,
      elderly: true,
      pets: false,
      work: '08:45',
      school: '07:45',
      transport: 'Carpool',
      home: 'House',
      ventilation: 'Openable windows',
      purifier: false,
      budget: 'Low cost',
      lifestyle: 'Early morning school run, wood-fired seasonal cooking',
      outdoorWindow: 'Midday (11 AM-3 PM)',
      commuteDistanceKm: 10,
    },
  },
};

export type HouseholdSensitivity = {
  level: 'High' | 'Moderate' | 'Standard';
  tags: string[];
};

/**
 * Classifies household air pollution sensitivity from vulnerable demographic indicators.
 * @param profile Validated household profile
 * @returns Risk level ('High' | 'Moderate' | 'Standard') and descriptive group tags
 */
export function householdSensitivity(profile: Profile): HouseholdSensitivity {
  const tags: string[] = [];
  if (profile.children) tags.push('Children');
  if (profile.elderly) tags.push('Older adults');
  if (profile.pets) tags.push('Pets');

  if (profile.children && profile.elderly) {
    return { level: 'High', tags };
  }
  if (profile.children || profile.elderly || profile.pets) {
    return { level: 'Moderate', tags };
  }
  return { level: 'Standard', tags: ['General population'] };
}
