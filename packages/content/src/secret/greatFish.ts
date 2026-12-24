import type { FishSecret } from '../types.ts';

/**
 * The great fish of the hunts, whose "water" is the hunt. Nothing about when
 * they bite is here, for each hunt says that. Of those that everybody pulls at
 * together (`secret/hunts.ts`) the fight given here is never played.
 */
export const GREAT_FISH_SECRETS: Readonly<Record<string, FishSecret>> = {
  'long-lantern': {
    habitats: ['long-lantern'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.42, stamina: 0.72 },
  },
  yawnshell: {
    habitats: ['yawnshell'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['sulker'], tempo: 0.4, stamina: 0.5 },
  },
  'hum-below': {
    habitats: ['hum-below'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.5, stamina: 0.5 },
  },
  // It comes up with a win over Orrowen, and never fights.
  'lake-fawn': {
    habitats: ['orrowen'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['drifter'], tempo: 0.4, stamina: 0.5 },
  },
};
