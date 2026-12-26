import type { FishSecret } from '../types.ts';

const EVERY_MOON = [
  'moon-none',
  'moon-sliver',
  'moon-half',
  'moon-swelling',
  'moon-full',
  'moon-shrinking',
  'moon-late-half',
  'moon-rind',
];

/** How the fish of the four late small places are caught (`src/latePlaces.ts`). */
export const LATE_SECRETS: Readonly<Record<string, FishSecret>> = {
  // ---- Hush
  'tiptoe-dace': {
    habitats: ['hush-water', 'dead-quiet'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.3, stamina: 0.3 },
  },
  'felt-slipper': {
    habitats: ['hush-water'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker'], tempo: 0.3, stamina: 0.34 },
  },
  'mums-the-wrasse': {
    habitats: ['hush-water'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'feinter'], tempo: 0.46, stamina: 0.54 },
  },
  'pin-drop': {
    habitats: ['dead-quiet', 'hush-water'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.5, stamina: 0.5 },
  },
  'reading-room-eel': {
    habitats: ['dead-quiet', 'hush-water'],
    share: 1,
    prefers: { time: ['day', 'dusk'], weather: ['rain', 'fog'], bait: ['eel-strip'] },
    fight: { behaviours: ['listener', 'sulker', 'circler'], tempo: 0.5, stamina: 0.86 },
  },
  shushark: {
    habitats: ['dead-quiet'],
    share: 1,
    prefers: { time: ['dusk', 'night'], weather: ['clear', 'fog'], bait: ['eel-strip'] },
    fight: { behaviours: ['listener', 'circler', 'darter'], tempo: 0.62, stamina: 0.92 },
  },
  'the-unsaid': {
    habitats: ['dead-quiet'],
    share: 1,
    prefers: { time: ['night', 'dawn'], weather: ['fog'], bait: ['glow-grub'] },
    fight: { behaviours: ['listener', 'drifter', 'diver'], tempo: 0.64, stamina: 0.98 },
  },
  // ---- The Moon Basin: there is water in it from dusk to dawn
  moonpenny: {
    habitats: EVERY_MOON,
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.31, stamina: 0.31 },
  },
  'waxing-bream': {
    habitats: ['moon-sliver', 'moon-half', 'moon-swelling', 'moon-full'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['leaper', 'drifter'], tempo: 0.48, stamina: 0.54 },
  },
  'waning-bream': {
    habitats: ['moon-shrinking', 'moon-late-half', 'moon-rind', 'moon-none'],
    share: 1,
    prefers: { time: ['dawn', 'night'], bait: ['lugworm'] },
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.48, stamina: 0.54 },
  },
  'nail-paring': {
    habitats: ['moon-sliver'],
    share: 1,
    prefers: { time: ['dusk', 'night'], weather: ['clear', 'wind'], bait: ['eel-strip'] },
    fight: { behaviours: ['slipper', 'darter'], tempo: 0.62, stamina: 0.76 },
  },
  'half-a-crown': {
    habitats: ['moon-half'],
    share: 1,
    prefers: { time: ['dusk', 'night'], weather: ['clear', 'fog'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'drifter', 'thrasher'], tempo: 0.44, stamina: 0.88 },
  },
  'gibbous-grouper': {
    habitats: ['moon-swelling'],
    share: 1,
    prefers: { time: ['dusk', 'night'], weather: ['rain', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['swaller', 'thrasher'], tempo: 0.48, stamina: 0.9 },
  },
  'the-moon-howler': {
    habitats: ['moon-full'],
    share: 1,
    prefers: { time: ['night'], weather: ['clear', 'wind'], bait: ['eel-strip'] },
    fight: { behaviours: ['leaper', 'thrasher', 'circler'], tempo: 0.68, stamina: 0.98 },
  },
  'nibbled-wheel': {
    habitats: ['moon-shrinking'],
    share: 1,
    prefers: { time: ['dawn', 'night'], weather: ['clear', 'fog'], bait: ['lugworm'] },
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.58, stamina: 0.78 },
  },
  'better-half': {
    habitats: ['moon-late-half'],
    share: 1,
    prefers: { time: ['dusk', 'dawn'], weather: ['clear', 'wind'], bait: ['glow-grub'] },
    fight: { behaviours: ['pair', 'circler', 'leaper'], tempo: 0.62, stamina: 0.92 },
  },
  'old-rind': {
    habitats: ['moon-rind'],
    share: 1,
    prefers: { time: ['dawn', 'night'], weather: ['rain', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.42, stamina: 0.88 },
  },
  'the-absent-moon': {
    habitats: ['moon-none'],
    share: 1,
    prefers: { time: ['night'], weather: ['clear', 'stars'], bait: ['glow-grub'] },
    fight: {
      behaviours: ['diver', 'drifter', 'thrasher'],
      tempo: 0.72,
      stamina: 1,
      own: 'new-moon',
    },
  },
  // ---- The Toe
  'odd-sock': {
    habitats: ['toe-water', 'toe-stirred'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.3, stamina: 0.34 },
  },
  fluffling: {
    habitats: ['toe-water'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.36, stamina: 0.28 },
  },
  tickletail: {
    habitats: ['toe-stirred', 'toe-water'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'leaper'], tempo: 0.58, stamina: 0.48 },
  },
  'bunion-crab': {
    habitats: ['toe-water', 'toe-stirred'],
    share: 1,
    prefers: { time: ['day', 'dusk'], weather: ['rain', 'storm'], bait: ['peeler-crab'] },
    fight: { behaviours: ['burrower', 'thrasher'], tempo: 0.46, stamina: 0.88 },
  },
  'chilblain-ray': {
    habitats: ['toe-stirred'],
    share: 1,
    prefers: { time: ['dawn', 'night'], weather: ['clear', 'wind'], bait: ['lugworm'] },
    fight: { behaviours: ['froster', 'circler', 'darter'], tempo: 0.62, stamina: 0.92 },
  },
  'the-littlest-toe': {
    habitats: ['toe-stirred'],
    share: 1,
    prefers: { time: ['day'], weather: ['clear', 'wind'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'leaper', 'thrasher'], tempo: 0.62, stamina: 0.98 },
  },
};

const WARM = ['paint-red', 'paint-orange', 'paint-yellow'];
const COLD = ['paint-green', 'paint-blue', 'paint-violet'];

/** Those of the Paintbox in the Godsdeep, by the colour that the bobber lies in. */
export const PAINTBOX_SECRETS: Readonly<Record<string, FishSecret>> = {
  'brush-dabbler': {
    habitats: [...WARM, ...COLD, 'paint-rinse'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.32, stamina: 0.32 },
  },
  'first-coat': {
    habitats: [...WARM, 'paint-rinse'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['lugworm'] },
    fight: { behaviours: ['leaper', 'darter'], tempo: 0.5, stamina: 0.52 },
  },
  'second-coat': {
    habitats: [...COLD, 'paint-rinse'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['diver', 'drifter'], tempo: 0.48, stamina: 0.54 },
  },
  'primary-ray': {
    habitats: ['paint-red', 'paint-yellow', 'paint-blue'],
    share: 1,
    prefers: { time: ['day', 'dusk'], weather: ['clear', 'wind'], bait: ['lugworm'] },
    fight: { behaviours: ['bower', 'circler', 'drifter'], tempo: 0.48, stamina: 0.88 },
  },
  'mixed-feelings': {
    habitats: ['paint-orange', 'paint-green', 'paint-violet'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], weather: ['rain', 'rainbow'], bait: ['peeler-crab'] },
    fight: { behaviours: ['pair', 'feinter', 'darter'], tempo: 0.6, stamina: 0.78 },
  },
  'palette-sole': {
    habitats: ['paint-rinse', 'paint-violet', 'paint-yellow'],
    share: 1,
    prefers: { time: ['dawn', 'day'], weather: ['clear', 'fog'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'feinter', 'diver'], tempo: 0.54, stamina: 0.92 },
  },
  'the-masterstroke': {
    habitats: ['paint-rinse'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], weather: ['clear', 'rainbow'], bait: ['eel-strip'] },
    fight: { behaviours: ['doubler', 'circler', 'leaper'], tempo: 0.66, stamina: 0.98 },
  },
};
