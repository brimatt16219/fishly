import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Glasswrack is caught. Server only. The goby and
 * the squid come and go between the roots of glass in the sea; the bowl on the
 * sand has the weather glass and, in a storm above all, the stroke itself.
 */
export const GLASSWRACK_SECRETS: Readonly<Record<string, FishSecret>> = {
  'marblecheek-goby': {
    habitats: ['glass-roots', 'strike-bowl', 'struck-cove', 'charged-cove', 'ringing-pool'],
    share: 1,
    prefers: { bait: ['lugworm', 'paper-moth'] },
    fight: { behaviours: ['darter', 'sulker'], tempo: 0.45, stamina: 0.25 },
  },
  'pane-flounder': {
    habitats: ['glass-roots', 'strike-bowl', 'struck-cove', 'charged-cove', 'ringing-pool'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.45, stamina: 0.4 },
  },
  'bottleneck-squid': {
    habitats: ['glass-roots', 'struck-cove', 'charged-cove'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab', 'eel-strip'] },
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.6, stamina: 0.5 },
  },
  'stormglass-puffer': {
    habitats: ['strike-bowl', 'ringing-pool'],
    share: 1,
    prefers: { weather: ['fog', 'rain', 'storm', 'wind'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.55, stamina: 0.65 },
  },
  forkstroke: {
    habitats: ['strike-bowl'],
    share: 1,
    prefers: { weather: ['storm', 'rain'], bait: ['glow-grub'] },
    fight: { behaviours: ['bolter', 'thrasher', 'leaper'], tempo: 0.7, stamina: 0.8 },
  },
};
