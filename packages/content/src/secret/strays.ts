import type { FishSecret, RarityId } from '../types.ts';

/**
 * What bites under a stray weather and nowhere else (`strays.ts`), and how often. Server
 * only. Like a traveller each is there beside what lives in the water anyway: its chance
 * comes from the Common fish alone, and neither luck nor a rod makes it larger.
 */
const stray = (
  behaviours: FishSecret['fight']['behaviours'],
  tempo: number,
  stamina: number,
  prefers: FishSecret['prefers'],
): FishSecret => ({
  habitats: ['under-a-stray'],
  share: 1,
  prefers,
  fight: { behaviours, tempo, stamina },
});

export const STRAY_SECRETS: Readonly<Record<string, FishSecret>> = {
  'fair-weather-friend': stray(['darter'], 0.52, 0.55, { weather: ['rain'], bait: ['lugworm'] }),
  'brolly-skate': stray(['skater', 'circler'], 0.6, 0.8, {
    weather: ['rain'],
    bait: ['shore-shrimp'],
  }),
  'who-goes-there': stray(['sulker'], 0.5, 0.6, { weather: ['fog'], bait: ['glow-grub'] }),
  'vague-idea': stray(['doubler', 'drifter'], 0.64, 0.85, {
    weather: ['fog'],
    bait: ['glow-grub'],
  }),
  'settling-smelt': stray(['drifter'], 0.48, 0.5, { season: ['winter'], bait: ['shore-shrimp'] }),
  'shaken-globe': stray(['circler', 'darter'], 0.66, 0.9, {
    season: ['winter'],
    bait: ['peeler-crab'],
  }),
  'hat-thief': stray(['darter', 'feinter'], 0.62, 0.7, { weather: ['wind'], bait: ['eel-strip'] }),
  'weathervane-pike': stray(['rider', 'diver'], 0.68, 0.95, {
    weather: ['wind'],
    bait: ['eel-strip'],
  }),
};

/** The chance of one of them out of all casts under its weather, or behind the travelling whales (`pod.ts`). */
export const STRAY_ODDS: Readonly<Partial<Record<RarityId, number>>> = {
  uncommon: 0.1,
  rare: 0.035,
  epic: 0.012,
  legendary: 0.004,
};
