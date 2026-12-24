import type { FishSecret } from '../types.ts';

/**
 * How the six fish of the old harbour under Lanternquay are caught. No sky is
 * seen from there, so only the hour means anything: the evening's light has
 * run down by dusk.
 */
export const LOW_HARBOUR_SECRETS: Readonly<Record<string, FishSecret>> = {
  shimmerdab: {
    habitats: ['sunk-light'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.5, stamina: 0.3 },
  },
  quaystreak: {
    habitats: ['sunk-light'],
    share: 1,
    prefers: { time: ['night'], bait: ['lugworm'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.48, stamina: 0.42 },
  },
  'fanlight-ray': {
    habitats: ['sunk-light'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.48, stamina: 0.5 },
  },
  'pierglass-pike': {
    habitats: ['sunk-light'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['eel-strip'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.68, stamina: 0.62 },
  },
  'girandole-squid': {
    habitats: ['sunk-light'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'diver', 'feinter'], tempo: 0.62, stamina: 0.8 },
  },
  duskhoard: {
    habitats: ['sunk-light'],
    share: 1,
    prefers: { time: ['dusk'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'diver', 'thrasher'], tempo: 0.56, stamina: 1 },
  },
};
