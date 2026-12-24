import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Open Palm is caught. Server only. The Thumbling
 * is there while the hand is open and three rise when it has closed, which is a
 * water of its own from dusk to dawn (`isles.ts`). The Ringfinger Wrasse stays.
 */
export const OPEN_PALM_SECRETS: Readonly<Record<string, FishSecret>> = {
  thumbling: {
    habitats: ['hollow'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.25, stamina: 0.15 },
  },
  'ringfinger-wrasse': {
    habitats: ['hollow', 'closed-hand'],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['shore-shrimp'] },
    even: ['weather'],
    fight: { behaviours: ['darter'], tempo: 0.4, stamina: 0.3 },
  },
  'knucklebone-goby': {
    habitats: ['closed-hand'],
    share: 1,
    prefers: { bait: ['lugworm', 'peeler-crab'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.35, stamina: 0.25 },
  },
  'fortune-fin': {
    habitats: ['closed-hand'],
    share: 1,
    prefers: { weather: ['rain', 'fog', 'storm'], bait: ['glow-grub'] },
    even: ['weather'],
    fight: { behaviours: ['feinter', 'drifter'], tempo: 0.5, stamina: 0.45 },
  },
  lifeline: {
    habitats: ['closed-hand'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub', 'eel-strip'] },
    fight: { behaviours: ['circler', 'diver', 'drifter'], tempo: 0.65, stamina: 0.85 },
  },
};
