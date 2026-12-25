import type { FishSecret } from '../types.ts';

/**
 * How the fish of Toadstools are caught. Its three waters are one bog at three
 * depths of a cap (`src/toadstools.ts`): the longer somebody keeps still, the
 * greater what bites.
 */
export const TOADSTOOLS_SECRETS: Readonly<Record<string, FishSecret>> = {
  doffcap: {
    habitats: ['cap-shade'],
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['lugworm'] },
    even: ['weather'],
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.25 },
  },
  sporeling: {
    habitats: ['half-light', 'cap-shade'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.4, stamina: 0.3 },
  },
  'night-light': {
    habitats: ['toad-light', 'half-light'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['sulker'], tempo: 0.4, stamina: 0.35 },
  },
  gillpleat: {
    habitats: ['cap-shade', 'half-light'],
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.5, stamina: 0.4 },
  },
  'tadpole-emeritus': {
    habitats: ['half-light', 'toad-light'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.45, stamina: 0.5 },
  },
  'fairy-ring-eel': {
    habitats: ['half-light', 'toad-light'],
    share: 1,
    prefers: { time: ['dawn', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'diver'], tempo: 0.55, stamina: 0.55 },
  },
  'inkcap-squid': {
    habitats: ['toad-light'],
    share: 1,
    prefers: { time: ['night'], season: ['autumn'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'drifter', 'sulker'], tempo: 0.55, stamina: 0.7 },
  },
  'old-sit-still': {
    habitats: ['toad-light'],
    share: 1,
    prefers: { time: ['dusk', 'night'], weather: ['rain'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'thrasher'], tempo: 0.45, stamina: 0.95 },
  },
};
