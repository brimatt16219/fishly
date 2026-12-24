import type { FishSecret } from '../types.ts';

/** A fish of the head of Emberjaw: no sky is seen in there, so only a bait is ever wished for, and an hour by a few. */
const within = (
  habitat: string,
  bait: string,
  fight: FishSecret['fight'],
  time?: FishSecret['prefers']['time'],
  isEven = false,
): FishSecret => ({
  habitats: [habitat],
  share: 1,
  prefers: { bait: [bait], ...(time && { time }) },
  ...(isEven && { even: ['time'] }),
  fight,
});

/**
 * How the fish inside the giant of Emberjaw are caught. Which dream there is
 * follows from what its player whispered (`dreams.ts`), so each has its own
 * water, and its Common fish wants nothing.
 */
export const EMBERJAW_WITHIN_SECRETS: Readonly<Record<string, FishSecret>> = {
  earworm: within('ear-water', 'lugworm', {
    behaviours: ['circler', 'drifter'],
    tempo: 0.5,
    stamina: 0.35,
  }),
  stirruptail: within(
    'ear-water',
    'shore-shrimp',
    {
      behaviours: ['darter', 'diver'],
      tempo: 0.55,
      stamina: 0.45,
    },
    ['dawn', 'day'],
    true,
  ),
  whorlfin: within(
    'ear-water',
    'peeler-crab',
    { behaviours: ['sulker', 'circler'], tempo: 0.5, stamina: 0.65 },
    ['dawn', 'dusk'],
  ),
  hearsay: within(
    'ear-water',
    'glow-grub',
    { behaviours: ['feinter', 'darter'], tempo: 0.7, stamina: 0.7 },
    ['night'],
  ),
  purlfish: within('dream-sea', 'shore-shrimp', {
    behaviours: ['drifter', 'sulker'],
    tempo: 0.45,
    stamina: 0.35,
  }),
  dropstitch: within(
    'dream-sea',
    'lugworm',
    {
      behaviours: ['circler', 'darter'],
      tempo: 0.6,
      stamina: 0.6,
    },
    ['dusk', 'night'],
    true,
  ),
  knitwhale: within(
    'dream-sea',
    'eel-strip',
    {
      behaviours: ['diver', 'drifter'],
      tempo: 0.5,
      stamina: 0.95,
    },
    ['night', 'dawn'],
    true,
  ),
  flurrykin: within('dream-snow', 'glow-grub', {
    behaviours: ['darter', 'drifter'],
    tempo: 0.6,
    stamina: 0.25,
  }),
  'snowshoe-sole': within(
    'dream-snow',
    'lugworm',
    {
      behaviours: ['sulker', 'diver'],
      tempo: 0.5,
      stamina: 0.65,
    },
    ['dawn', 'day'],
    true,
  ),
  'hot-icicle': within(
    'dream-snow',
    'peeler-crab',
    {
      behaviours: ['leaper', 'darter'],
      tempo: 0.7,
      stamina: 0.75,
    },
    ['dusk', 'night'],
    true,
  ),
  noodlewhip: within('dream-supper', 'shore-shrimp', {
    behaviours: ['drifter', 'darter'],
    tempo: 0.55,
    stamina: 0.3,
  }),
  'crouton-crab': within(
    'dream-supper',
    'peeler-crab',
    {
      behaviours: ['thrasher', 'sulker'],
      tempo: 0.6,
      stamina: 0.6,
    },
    ['day', 'dusk'],
    true,
  ),
  'latticepie-ray': within(
    'dream-supper',
    'eel-strip',
    {
      behaviours: ['circler', 'sulker'],
      tempo: 0.55,
      stamina: 0.85,
    },
    ['dusk', 'night'],
    true,
  ),
  nodfin: within('dream-night', 'glow-grub', {
    behaviours: ['sulker', 'drifter'],
    tempo: 0.35,
    stamina: 0.35,
  }),
  'eiderdown-ray': within(
    'dream-night',
    'shore-shrimp',
    {
      behaviours: ['drifter', 'diver'],
      tempo: 0.45,
      stamina: 0.7,
    },
    ['night', 'dawn'],
    true,
  ),
  'last-yawn': within(
    'dream-night',
    'eel-strip',
    { behaviours: ['circler', 'drifter', 'sulker'], tempo: 0.55, stamina: 1 },
    ['night', 'dawn'],
  ),
};
