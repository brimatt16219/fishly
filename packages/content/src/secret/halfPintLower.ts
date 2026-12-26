import type { FishSecret } from '../types.ts';

const LAMPS = 'the-lamps';
const ROAD = 'the-road';

/** How the twelve of the lower two layers are caught, by the same habits as those above them (`halfPint.ts`). */
export const HALF_PINT_LOWER_SECRETS: Readonly<Record<string, FishSecret>> = {
  'matchstick-minnow': {
    habitats: [LAMPS],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.52, stamina: 0.44 },
  },
  'stubbed-toadfish': {
    habitats: [LAMPS],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.52, stamina: 0.54 },
  },
  'blackout-blenny': {
    habitats: [LAMPS],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'circler'], tempo: 0.56, stamina: 0.54 },
  },
  'bump-in-the-night': {
    habitats: [LAMPS],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.6, stamina: 0.76 },
  },
  'fusebox-grouper': {
    habitats: [LAMPS],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['feinter', 'circler', 'diver'], tempo: 0.64, stamina: 0.88 },
  },
  'lights-out': {
    habitats: [LAMPS],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'feinter', 'circler'], tempo: 0.7, stamina: 1 },
  },
  'catseye-tetra': {
    habitats: [ROAD],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.54, stamina: 0.46 },
  },
  'pothole-puffer': {
    habitats: [ROAD],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.54, stamina: 0.56 },
  },
  'kerbstone-loach': {
    habitats: [ROAD],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.58, stamina: 0.56 },
  },
  turnpike: {
    habitats: [ROAD],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'diver'], tempo: 0.62, stamina: 0.8 },
  },
  'double-decker': {
    habitats: [ROAD],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler', 'feinter'], tempo: 0.66, stamina: 0.92 },
  },
  'the-one-before': {
    habitats: [ROAD],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'circler', 'sulker'], tempo: 0.72, stamina: 1 },
  },
};
