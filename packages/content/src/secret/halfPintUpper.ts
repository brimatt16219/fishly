import type { FishSecret } from '../types.ts';

const CORKS = ['the-corks'];
const SHUT = ['out-of-season'];

/** How the fish of the Corks and of the shut beach are caught: by the hour, as those of the Green and the Snow. */
export const HALF_PINT_UPPER_SECRETS: Readonly<Record<string, FishSecret>> = {
  'bung-goby': {
    habitats: CORKS,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.47, stamina: 0.38 },
  },
  'stopper-perch': {
    habitats: CORKS,
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.48, stamina: 0.4 },
  },
  'bobbing-toby': {
    habitats: CORKS,
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['leaper', 'circler'], tempo: 0.5, stamina: 0.5 },
  },
  'corkscrew-pipefish': {
    habitats: CORKS,
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'diver'], tempo: 0.58, stamina: 0.66 },
  },
  cellarman: {
    habitats: CORKS,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler', 'feinter'], tempo: 0.61, stamina: 0.8 },
  },
  'the-magnum': {
    habitats: CORKS,
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['thrasher', 'circler', 'leaper'], tempo: 0.64, stamina: 0.98 },
  },
  'shutter-dab': {
    habitats: SHUT,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.48, stamina: 0.42 },
  },
  'off-season-sole': {
    habitats: SHUT,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.53, stamina: 0.52 },
  },
  'windbreak-wrasse': {
    habitats: SHUT,
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.57, stamina: 0.7 },
  },
  'wish-you-were-here': {
    habitats: SHUT,
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'feinter', 'circler'], tempo: 0.62, stamina: 0.84 },
  },
  'the-one-good-day': {
    habitats: SHUT,
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'circler', 'diver'], tempo: 0.67, stamina: 1 },
  },
};
