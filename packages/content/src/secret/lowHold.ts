import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Low Hold is caught. Server only. Its two waters
 * are one: with the player's own lamp lit, or out (`hold.ts`). The time of day is
 * heard down there only through the hatch.
 */
export const LOW_HOLD_SECRETS: Readonly<Record<string, FishSecret>> = {
  'ballast-loach': {
    habitats: ['lamplit-hold', 'dark-hold'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.4, stamina: 0.35 },
  },
  'ledger-flounder': {
    habitats: ['lamplit-hold'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['drifter'], tempo: 0.4, stamina: 0.4 },
  },
  'gilt-button': {
    habitats: ['lamplit-hold'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'darter'], tempo: 0.6, stamina: 0.5 },
  },
  'stowaway-eel': {
    habitats: ['dark-hold'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['eel-strip', 'lugworm'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.5, stamina: 0.45 },
  },
  'gunport-sturgeon': {
    habitats: ['dark-hold'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['diver', 'thrasher', 'drifter'], tempo: 0.55, stamina: 0.95 },
  },
};
