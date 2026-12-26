import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Godsdeep is caught. Server only. The five waters are five
 * depths on one line (`godsdeep.ts`): which of them a line hangs in, the room decides.
 */
export const GODSDEEP_SECRETS: Readonly<Record<string, FishSecret>> = {
  // ---- On forty metres of rope
  'plumbline-eel': {
    habitats: ['first-rope'],
    share: 1.2,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.36, stamina: 0.4 },
  },
  'inkwell-herring': {
    habitats: ['first-rope'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.42, stamina: 0.34 },
  },
  'wrong-number-wrasse': {
    habitats: ['first-rope'],
    share: 1,
    prefers: { time: ['day', 'dawn'], bait: ['peeler-crab'] },
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.5, stamina: 0.52 },
  },
  'dropped-glove-squid': {
    habitats: ['first-rope', 'last-daylight'],
    share: 1,
    prefers: { time: ['night', 'dusk'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.48, stamina: 0.56 },
  },
  'paperwhite-marlin': {
    habitats: ['first-rope'],
    share: 1,
    prefers: { time: ['day', 'dusk'], weather: ['clear', 'wind'], bait: ['eel-strip'] },
    fight: { behaviours: ['leaper', 'darter', 'thrasher'], tempo: 0.66, stamina: 0.78 },
  },
  // ---- The last of the daylight
  'bath-sponge-goby': {
    habitats: ['last-daylight'],
    share: 1.1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'sulker'], tempo: 0.36, stamina: 0.32 },
  },
  'wide-awake-pike': {
    habitats: ['last-daylight', 'table-water'],
    share: 1.1,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'thrasher'], tempo: 0.4, stamina: 0.36 },
  },
  'windowpane-catfish': {
    habitats: ['last-daylight'],
    share: 1,
    prefers: { time: ['day', 'dawn'], bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.46, stamina: 0.5 },
  },
  'lantern-skate': {
    habitats: ['last-daylight'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.44, stamina: 0.6 },
  },
  'brolly-mouth-eel': {
    habitats: ['last-daylight', 'the-ink'],
    share: 1,
    prefers: { weather: ['rain', 'storm', 'fog'], bait: ['eel-strip'] },
    fight: { behaviours: ['feinter', 'diver'], tempo: 0.5, stamina: 0.58 },
  },
  'one-thought-octopus': {
    habitats: ['last-daylight'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], weather: ['clear', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['drifter', 'feinter', 'sulker'], tempo: 0.56, stamina: 0.76 },
  },
  // ---- Beside the Long Table
  'crumb-worm': {
    habitats: ['table-water'],
    share: 1.1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.32, stamina: 0.34 },
  },
  'bowline-hagfish': {
    habitats: ['table-water', 'the-ink'],
    share: 1,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.34, stamina: 0.36 },
  },
  'second-helping-crab': {
    habitats: ['table-water'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'thrasher'], tempo: 0.44, stamina: 0.62 },
  },
  'five-in-a-row': {
    habitats: ['table-water'],
    share: 1,
    prefers: { time: ['night', 'dawn'], weather: ['clear', 'fog'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'drifter', 'circler'], tempo: 0.42, stamina: 0.84 },
  },
  'six-gill-great-aunt': {
    habitats: ['table-water'],
    share: 1,
    prefers: { time: ['night', 'dusk'], weather: ['fog', 'rain', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['shoulderer', 'circler', 'diver'], tempo: 0.54, stamina: 0.94 },
  },
  // ---- The Ink
  'sorry-fangtooth': {
    habitats: ['the-ink'],
    share: 1.1,
    prefers: { time: ['night'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'sulker'], tempo: 0.36, stamina: 0.34 },
  },
  'vain-angler': {
    habitats: ['the-ink'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.5, stamina: 0.54 },
  },
  'patient-angler': {
    habitats: ['the-ink'],
    share: 1,
    prefers: { time: ['night', 'day'], weather: ['fog', 'clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['listener', 'sulker', 'diver'], tempo: 0.44, stamina: 0.9 },
  },
  'look-alike-angler': {
    habitats: ['the-ink'],
    share: 1,
    prefers: { time: ['dusk', 'dawn'], weather: ['rain', 'wind', 'storm'], bait: ['glow-grub'] },
    fight: { behaviours: ['doubler', 'darter', 'circler'], tempo: 0.64, stamina: 0.76 },
  },
  'fairy-light-siphon': {
    habitats: ['the-ink'],
    share: 1,
    prefers: { time: ['night', 'dusk'], weather: ['clear', 'wind'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['shier', 'drifter', 'circler'], tempo: 0.56, stamina: 0.94 },
  },
  // ---- By the bed
  'forty-winks': {
    habitats: ['his-water'],
    share: 1.2,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.34, stamina: 0.44 },
  },
  'the-pillow-ray': {
    habitats: ['his-water', 'the-ink'],
    share: 1,
    prefers: { time: ['night', 'dawn'], weather: ['fog', 'clear'], bait: ['lugworm'] },
    fight: { behaviours: ['swaller', 'circler', 'diver'], tempo: 0.62, stamina: 0.98 },
  },
  'the-little-sleeper': {
    habitats: ['his-water'],
    share: 1,
    prefers: { time: ['night', 'dusk'], weather: ['clear', 'stars'], bait: ['glow-grub'] },
    fight: {
      behaviours: ['diver', 'leaper', 'thrasher'],
      tempo: 0.74,
      stamina: 1,
      own: 'nodding-off',
    },
  },
};
