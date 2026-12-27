import type { FishSecret } from '../types.ts';

/** Where the giants of the late areas are, when, and how they pull: slowly, and for a long time. */
export const LATE_GIANT_SECRETS: Readonly<Record<string, FishSecret>> = {
  'the-great-low': {
    habitats: ['wild-sea'],
    share: 1,
    prefers: { weather: ['storm', 'wind'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'thrasher', 'drifter'], tempo: 0.6, stamina: 1 },
  },
  'the-whole-rest': {
    habitats: ['whirling-sea'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'circler', 'diver'], tempo: 0.6, stamina: 1 },
  },
  'the-counterpane': {
    habitats: ['his-water'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'diver', 'drifter'], tempo: 0.62, stamina: 1 },
  },
  'what-was-quiet': {
    habitats: ['hush-water'],
    share: 1,
    prefers: { weather: ['fog', 'clear'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'circler', 'drifter'], tempo: 0.58, stamina: 1 },
  },
};
