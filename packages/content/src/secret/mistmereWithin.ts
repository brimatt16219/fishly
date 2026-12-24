import type { FishSecret } from '../types.ts';

/**
 * How the fish behind the doors of Mistmere Fen are caught, and those of the
 * High Moss. Indoors only the hour means anything; on the Moss the sky does as
 * well. Nobody needs the bell for any of them but those by a lit house, whose
 * light is what one gets for seeing somebody home (`homes.ts`).
 */
export const MISTMERE_WITHIN_SECRETS: Readonly<Record<string, FishSecret>> = {
  sopling: {
    habitats: ['flooded-kitchen'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.45, stamina: 0.3 },
  },
  'dumpling-goby': {
    habitats: ['flooded-kitchen'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.4, stamina: 0.45 },
  },
  simmerling: {
    habitats: ['flooded-kitchen'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.6, stamina: 0.55 },
  },
  hearthkeeper: {
    habitats: ['flooded-kitchen'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'thrasher', 'diver'], tempo: 0.6, stamina: 0.95 },
  },
  'tremolo-dace': {
    habitats: ['second-bell'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.55, stamina: 0.3 },
  },
  clapperling: {
    habitats: ['second-bell'],
    share: 1,
    prefers: { weather: ['wind', 'storm'], bait: ['lugworm'] },
    even: ['weather'],
    fight: { behaviours: ['drifter', 'thrasher'], tempo: 0.5, stamina: 0.45 },
  },
  overtone: {
    habitats: ['second-bell'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.6, stamina: 0.7 },
  },
  unrung: {
    habitats: ['second-bell'],
    share: 1,
    prefers: { time: ['night'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'sulker', 'feinter'], tempo: 0.6, stamina: 1 },
  },
  stepwaiter: {
    habitats: ['homelight'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.45, stamina: 0.3 },
  },
  'windowlit-perch': {
    habitats: ['homelight'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.5, stamina: 0.45 },
  },
  latecomer: {
    habitats: ['homelight'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'leaper'], tempo: 0.65, stamina: 0.5 },
  },
  'porchlight-eel': {
    habitats: ['homelight'],
    share: 1,
    prefers: { weather: ['rain', 'fog', 'storm'], bait: ['eel-strip'] },
    even: ['weather'],
    fight: { behaviours: ['circler', 'diver'], tempo: 0.6, stamina: 0.8 },
  },
  peatling: {
    habitats: ['high-water'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.4, stamina: 0.35 },
  },
  'tuftback-char': {
    habitats: ['high-water'],
    share: 1,
    prefers: { weather: ['wind', 'clear'], season: ['summer'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.6, stamina: 0.55 },
  },
  butterbelly: {
    habitats: ['high-water'],
    share: 1,
    prefers: { weather: ['fog', 'rain'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.45, stamina: 0.85 },
  },
};
