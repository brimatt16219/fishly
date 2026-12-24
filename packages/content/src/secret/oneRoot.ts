import type { FishSecret } from '../types.ts';

/** A fish of the caves: no sky is seen down there, so they go by bait and the hour. `mild`: an hour it only leans to. */
const below = (
  habitats: readonly string[],
  bait: string,
  fight: FishSecret['fight'],
  time?: FishSecret['prefers']['time'],
  mild?: 'mild',
): FishSecret => ({
  habitats: [...habitats],
  share: 1,
  prefers: { bait: [bait], ...(time && { time }) },
  ...(mild && { even: ['time'] }),
  fight,
});

/**
 * How the fish of the caves under the old islands are caught. Those of the
 * First Rods are fought with a Driftwood Rod, which helps nobody: they are
 * heavy and slow, and none is quicker than a new player can follow.
 */
export const ONE_ROOT_SECRETS: Readonly<Record<string, FishSecret>> = {
  snuffback: below(['first-water'], 'lugworm', {
    behaviours: ['drifter', 'sulker'],
    tempo: 0.3,
    stamina: 0.4,
  }),
  'bygone-bream': below(
    ['first-water'],
    'shore-shrimp',
    {
      behaviours: ['circler', 'drifter'],
      tempo: 0.35,
      stamina: 0.5,
    },
    ['dawn', 'day'],
    'mild',
  ),
  taperwhisker: below(
    ['first-water'],
    'glow-grub',
    { behaviours: ['sulker', 'diver'], tempo: 0.4, stamina: 0.65 },
    ['dusk', 'night'],
  ),
  'old-hundredth': below(
    ['first-water'],
    'peeler-crab',
    {
      behaviours: ['drifter', 'thrasher', 'sulker'],
      tempo: 0.42,
      stamina: 0.85,
    },
    ['dusk', 'night'],
    'mild',
  ),
  // What a fish likes down there is a colour: each but the common one comes to two of the four.
  dimling: below(
    ['dull-light', 'rose-light', 'gold-light', 'green-light', 'blue-light'],
    'shore-shrimp',
    { behaviours: ['drifter', 'darter'], tempo: 0.5, stamina: 0.35 },
  ),
  blushgill: below(
    ['rose-light', 'gold-light'],
    'lugworm',
    {
      behaviours: ['circler', 'drifter'],
      tempo: 0.55,
      stamina: 0.45,
    },
    ['dawn', 'day'],
    'mild',
  ),
  verdigrim: below(
    ['rose-light', 'green-light'],
    'peeler-crab',
    {
      behaviours: ['sulker', 'feinter'],
      tempo: 0.55,
      stamina: 0.65,
    },
    ['day', 'dusk'],
    'mild',
  ),
  'noonday-ray': below(
    ['gold-light', 'blue-light'],
    'eel-strip',
    { behaviours: ['diver', 'circler'], tempo: 0.6, stamina: 0.8 },
    ['day'],
  ),
  sevenlight: below(
    ['green-light', 'blue-light'],
    'glow-grub',
    { behaviours: ['circler', 'feinter', 'darter'], tempo: 0.7, stamina: 0.95 },
    ['dusk', 'night'],
  ),
  steepling: below(['peat-heart'], 'lugworm', {
    behaviours: ['drifter', 'circler'],
    tempo: 0.5,
    stamina: 0.4,
  }),
  stumblefin: below(
    ['peat-heart'],
    'peeler-crab',
    {
      behaviours: ['sulker', 'drifter'],
      tempo: 0.5,
      stamina: 0.5,
    },
    ['dusk', 'night'],
    'mild',
  ),
  wickmouth: below(
    ['peat-heart'],
    'glow-grub',
    { behaviours: ['sulker', 'feinter'], tempo: 0.6, stamina: 0.7 },
    ['night', 'dawn'],
  ),
  'tannin-king': below(
    ['peat-heart'],
    'eel-strip',
    {
      behaviours: ['diver', 'thrasher', 'sulker'],
      tempo: 0.65,
      stamina: 1,
    },
    ['night', 'dawn'],
    'mild',
  ),
  // One lives on both sides of him, two on his left and one on his right.
  twanger: below(['left-spring', 'right-spring'], 'lugworm', {
    behaviours: ['darter', 'drifter'],
    tempo: 0.55,
    stamina: 0.4,
  }),
  rustcheek: below(
    ['left-spring'],
    'peeler-crab',
    {
      behaviours: ['sulker', 'thrasher'],
      tempo: 0.6,
      stamina: 0.7,
    },
    ['night', 'dawn'],
    'mild',
  ),
  steamfrill: below(
    ['right-spring'],
    'shore-shrimp',
    {
      behaviours: ['circler', 'feinter'],
      tempo: 0.65,
      stamina: 0.8,
    },
    ['day', 'dusk'],
    'mild',
  ),
  'bedspring-eel': below(
    ['left-spring'],
    'eel-strip',
    {
      behaviours: ['darter', 'circler', 'diver'],
      tempo: 0.75,
      stamina: 1,
    },
    ['dusk', 'night'],
    'mild',
  ),
  // The larder: one likes it best when everybody else has gone to bed.
  leftover: below(['larder-melt'], 'lugworm', {
    behaviours: ['drifter', 'sulker'],
    tempo: 0.55,
    stamina: 0.4,
  }),
  'bottom-shelf': below(
    ['larder-melt'],
    'glow-grub',
    { behaviours: ['sulker', 'diver'], tempo: 0.55, stamina: 0.6 },
    ['dawn', 'day'],
    'mild',
  ),
  'old-preserve': below(
    ['larder-melt'],
    'shore-shrimp',
    { behaviours: ['circler', 'thrasher'], tempo: 0.65, stamina: 0.8 },
    ['day', 'dusk'],
    'mild',
  ),
  'midnight-snack': below(
    ['larder-melt'],
    'eel-strip',
    { behaviours: ['feinter', 'darter', 'diver'], tempo: 0.75, stamina: 0.95 },
    ['night'],
  ),
  // Turnturtle lies under the sky, and its fish go by that too.
  'tiptoe-goby': below(['turtle-lee'], 'shore-shrimp', {
    behaviours: ['drifter', 'darter'],
    tempo: 0.45,
    stamina: 0.35,
  }),
  'hush-ray': {
    ...below(['turtle-lee'], 'peeler-crab', {
      behaviours: ['circler', 'sulker'],
      tempo: 0.5,
      stamina: 0.5,
    }),
    prefers: { bait: ['peeler-crab'], weather: ['clear', 'fog'] },
  },
  benchwarmer: below(['fish-well'], 'lugworm', {
    behaviours: ['sulker', 'drifter'],
    tempo: 0.5,
    stamina: 0.4,
  }),
  'bilge-ladle': {
    ...below(['fish-well'], 'peeler-crab', {
      behaviours: ['diver', 'circler'],
      tempo: 0.6,
      stamina: 0.7,
    }),
    prefers: { bait: ['peeler-crab'], weather: ['rain', 'storm'] },
    even: ['weather'],
  },
  'last-one-in': below(
    ['fish-well'],
    'glow-grub',
    { behaviours: ['circler', 'feinter', 'thrasher'], tempo: 0.7, stamina: 1 },
    ['dusk'],
  ),
};
