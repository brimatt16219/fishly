import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Stormcrown Isles is caught. Server only. The
 * basins are three waters by the clock (`storm.ts`): what is left over between
 * waves, what the seventh fills, and the few of those that hold something
 * better. The great ones fill only on a day of storm, and the pool on the Kiln
 * Isle wakes for a minute after each strike.
 */
export const STORMCROWN_SECRETS: Readonly<Record<string, FishSecret>> = {
  // ---- Lee Harbour
  'chain-bream': {
    habitats: ['lee-water'],
    share: 1.2,
    prefers: { time: ['dawn', 'day'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.42, stamina: 0.45 },
  },
  'tin-herring': {
    habitats: ['lee-water', 'wild-sea'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'leaper'], tempo: 0.5, stamina: 0.3 },
  },
  'bollard-blenny': {
    habitats: ['lee-water'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.45, stamina: 0.6 },
  },
  'oilskin-mullet': {
    habitats: ['lee-water', 'eye-water'],
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['lugworm'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.48, stamina: 0.4 },
  },
  'anchor-crab': {
    habitats: ['lee-water', 'eye-water'],
    share: 1,
    prefers: { time: ['night', 'dawn'], weather: ['wind', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['burrower', 'sulker', 'thrasher'], tempo: 0.42, stamina: 0.78 },
  },

  // ---- The wild sea
  'gale-gurnard': {
    habitats: ['wild-sea'],
    share: 1.2,
    prefers: { weather: ['wind', 'storm'], bait: ['shore-shrimp'] },
    even: ['weather'],
    fight: { behaviours: ['leaper', 'drifter'], tempo: 0.56, stamina: 0.45 },
  },
  'ten-umbrella-squid': {
    habitats: ['wild-sea'],
    share: 1,
    prefers: { time: ['night', 'dusk'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.54, stamina: 0.42 },
  },
  'flag-shark': {
    habitats: ['wild-sea'],
    share: 1,
    prefers: { time: ['dusk', 'night'], weather: ['storm', 'wind'], bait: ['eel-strip'] },
    fight: { behaviours: ['rider', 'circler', 'thrasher'], tempo: 0.6, stamina: 0.8 },
  },
  'porthole-grouper': {
    habitats: ['wild-sea', 'eye-water'],
    share: 1,
    prefers: { time: ['dawn', 'day'], weather: ['storm', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['shoulderer', 'sulker', 'diver'], tempo: 0.5, stamina: 0.9 },
  },

  // ---- The Terraces
  'flood-goby': {
    habitats: ['slate-basin', 'seventh-basin', 'bright-basin', 'great-basin'],
    share: 1.2,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'sulker'], tempo: 0.42, stamina: 0.3 },
  },
  'landing-loach': {
    habitats: ['slate-basin', 'seventh-basin'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.42, stamina: 0.5 },
  },
  'loose-slate': {
    habitats: ['seventh-basin', 'bright-basin'],
    share: 1,
    prefers: { time: ['day', 'dawn'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.45, stamina: 0.65 },
  },
  'overflow-eel': {
    habitats: ['slate-basin', 'seventh-basin'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['feinter', 'sulker'], tempo: 0.5, stamina: 0.55 },
  },
  'foam-maned-jack': {
    habitats: ['seventh-basin', 'bright-basin', 'great-basin'],
    share: 1,
    prefers: { weather: ['wind', 'storm'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['rider', 'leaper', 'darter'], tempo: 0.76, stamina: 0.7 },
  },
  'seventh-bell-wrasse': {
    habitats: ['seventh-basin', 'bright-basin', 'great-basin'],
    share: 1,
    prefers: { time: ['day', 'dusk'], weather: ['storm', 'rain'], bait: ['peeler-crab'] },
    fight: { behaviours: ['singer', 'circler', 'sulker'], tempo: 0.55, stamina: 0.88 },
  },
  'drowned-duchess': {
    habitats: ['great-basin', 'bright-basin'],
    share: 1,
    prefers: { time: ['night', 'dusk'], weather: ['storm'], bait: ['glow-grub'] },
    fight: { behaviours: ['bower', 'drifter', 'circler'], tempo: 0.6, stamina: 0.95 },
  },

  // ---- The Kiln Isle
  'hotfoot-sole': {
    habitats: ['glass-pool', 'woken-pool'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.36, stamina: 0.4 },
  },
  'windowpane-eel': {
    habitats: ['glass-pool', 'woken-pool'],
    share: 1,
    prefers: { time: ['day', 'dawn'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'drifter'], tempo: 0.54, stamina: 0.5 },
  },
  'crackle-ray': {
    habitats: ['woken-pool'],
    share: 1,
    prefers: { time: ['dusk', 'night'], weather: ['storm', 'rain'], bait: ['eel-strip'] },
    fight: { behaviours: ['bolter', 'thrasher', 'feinter'], tempo: 0.74, stamina: 0.7 },
  },
  filament: {
    habitats: ['woken-pool'],
    share: 1,
    prefers: { time: ['night'], weather: ['storm', 'wind'], bait: ['glow-grub'] },
    fight: { behaviours: ['bolter', 'darter', 'leaper'], tempo: 0.8, stamina: 0.8 },
  },

  // ---- The Eye
  'pocket-sunfish': {
    habitats: ['eye-water'],
    share: 1.2,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.35, stamina: 0.4 },
  },
  'spare-heir': {
    habitats: ['eye-water'],
    share: 1,
    prefers: { time: ['day', 'dawn'], season: ['summer', 'spring'], bait: ['peeler-crab'] },
    fight: { behaviours: ['pair', 'circler', 'thrasher'], tempo: 0.62, stamina: 0.95 },
  },
  fairweather: {
    habitats: ['eye-water'],
    share: 1,
    prefers: { time: ['day'], weather: ['clear', 'rainbow'], bait: ['eel-strip'] },
    fight: { behaviours: ['leaper', 'darter', 'circler'], tempo: 0.78, stamina: 1, own: 'sun-out' },
  },
};
