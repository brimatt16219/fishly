import type { FishSecret } from '../types.ts';

/**
 * How the fish of Glowering are caught (task 5.143). Under the rock there is no day and no weather,
 * but whoever lives there knows of both: they hear the rain in the falls, and the light at the mouths
 * comes and goes. The caves lie on three levels, and the rarest are at the bottom.
 */
const outside = ['lightwell', 'weeps'] as const;
const upper = ['nave-well', 'curtain-water', 'garden-water', 'points-water'] as const;
const middle = ['egg-water', 'parlour-water', 'lit-shallows', 'siding-water'] as const;
const deep = ['dark-reach', 'beams-water', 'last-water'] as const;

export const GLOWERING_SECRETS: Readonly<Record<string, FishSecret>> = {
  dimlet: {
    habitats: [...outside, ...upper, ...middle, ...deep],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.42, stamina: 0.2 },
  },
  'moss-tickler': {
    habitats: [
      'weeps',
      'curtain-water',
      'garden-water',
      'parlour-water',
      'dark-reach',
      'last-water',
    ],
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['lugworm'] },
    even: ['weather'],
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.44, stamina: 0.36 },
  },
  'cart-chaser': {
    habitats: [
      'lightwell',
      'weeps',
      'nave-well',
      'points-water',
      'curtain-water',
      'parlour-water',
      'siding-water',
      'egg-water',
      'lit-shallows',
      'beams-water',
    ],
    share: 1,
    prefers: { time: ['day', 'dawn'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'bolter'], tempo: 0.56, stamina: 0.34 },
  },
  'after-you': {
    habitats: ['curtain-water', 'nave-well', 'parlour-water', 'dark-reach', 'beams-water'],
    share: 1,
    prefers: { time: ['night', 'dusk'], bait: ['lugworm', 'glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.5, stamina: 0.56 },
  },
  afterglow: {
    habitats: ['lightwell', 'garden-water', 'points-water', 'lit-shallows', 'last-water'],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['glow-grub'] },
    even: ['weather'],
    fight: { behaviours: ['darter', 'circler'], tempo: 0.62, stamina: 0.56 },
  },
  'hollow-gem': {
    habitats: ['egg-water', 'siding-water', 'points-water', 'parlour-water'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.46, stamina: 0.84 },
  },
  'other-way-round': {
    habitats: ['beams-water', 'dark-reach', 'lit-shallows', 'last-water'],
    share: 1,
    prefers: { weather: ['wind', 'storm'], bait: ['eel-strip'] },
    even: ['weather'],
    fight: { behaviours: ['bolter', 'feinter'], tempo: 0.6, stamina: 0.8 },
  },
  'last-to-leave': {
    habitats: ['last-water'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub', 'eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'drifter', 'thrasher'], tempo: 0.62, stamina: 1 },
  },
};
