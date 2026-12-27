import type { FishSecret } from '../types.ts';

/** How the fish of the Rehearsal are caught (`src/undertow.ts`). */
export const REHEARSAL_SECRETS: Readonly<Record<string, FishSecret>> = {
  'page-turner': {
    habitats: [
      'rehearsal',
      'rehearsal-low',
      'rehearsal-middle',
      'rehearsal-high',
      'rehearsal-chord',
    ],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.3, stamina: 0.31 },
  },
  'metronome-minnow': {
    habitats: ['rehearsal', 'rehearsal-low', 'rehearsal-middle', 'rehearsal-high'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.31, stamina: 0.3 },
  },
  'humming-haddock': {
    habitats: ['rehearsal', 'rehearsal-low'],
    share: 1,
    prefers: { time: ['dawn', 'dusk', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.46, stamina: 0.52 },
  },
  'inner-part-perch': {
    habitats: ['rehearsal-middle', 'rehearsal'],
    share: 1,
    prefers: { time: ['dawn', 'day', 'dusk'], bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.47, stamina: 0.5 },
  },
  'descant-damsel': {
    habitats: ['rehearsal-high', 'rehearsal'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'leaper'], tempo: 0.52, stamina: 0.48 },
  },
  'drone-catfish': {
    habitats: ['rehearsal-low'],
    share: 1,
    prefers: {
      weather: ['fog', 'rain'],
      bait: ['eel-strip'],
    },
    fight: { behaviours: ['swaller', 'circler'], tempo: 0.45, stamina: 0.84 },
  },
  'countertenor-cod': {
    habitats: ['rehearsal-middle'],
    share: 1,
    prefers: {
      weather: ['clear', 'fog'],
      bait: ['peeler-crab'],
    },
    fight: { behaviours: ['listener', 'feinter'], tempo: 0.54, stamina: 0.8 },
  },
  'piccolo-pipefish': {
    habitats: ['rehearsal-high'],
    share: 1,
    prefers: {
      weather: ['clear', 'wind'],
      bait: ['shore-shrimp'],
    },
    fight: { behaviours: ['darter', 'listener'], tempo: 0.66, stamina: 0.74 },
  },
  'quarter-rest-ray': {
    habitats: ['rehearsal-low', 'rehearsal-high', 'rehearsal-middle', 'rehearsal-chord'],
    share: 1,
    prefers: {
      weather: ['clear', 'fog'],
      bait: ['glow-grub'],
    },
    fight: { behaviours: ['listener', 'drifter', 'circler'], tempo: 0.6, stamina: 0.9 },
  },
  'the-full-chord': {
    habitats: ['rehearsal-chord'],
    share: 1,
    prefers: {
      weather: ['clear', 'fog'],
      bait: ['glow-grub'],
    },
    fight: { behaviours: ['listener', 'leaper', 'thrasher'], tempo: 0.66, stamina: 0.98 },
  },
};
