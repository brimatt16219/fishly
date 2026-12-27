import type { FishSecret } from '../types.ts';

/**
 * How the fish of Ebb Street are caught. The tide goes by the hour already, so they mind the
 * hour itself but a little; two of them are there only while it turns.
 */
const STREET = ['street-high', 'turning-tide', 'gate-pool'] as const;
const ALL = [...STREET, 'kept-tub', 'cellar-tide'] as const;

export const EBB_STREET_SECRETS: Readonly<Record<string, FishSecret>> = {
  'doorstep-goby': {
    habitats: ALL,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.3, stamina: 0.3 },
  },
  'gutter-wrasse': {
    habitats: STREET,
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.36, stamina: 0.3 },
  },
  cobblefoot: {
    habitats: ALL,
    share: 1,
    prefers: { weather: ['clear', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.42, stamina: 0.45 },
  },
  'letterbox-eel': {
    habitats: ['gate-pool', 'turning-tide', 'cellar-tide'],
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['eel-strip'] },
    even: ['weather'],
    fight: { behaviours: ['circler'], tempo: 0.45, stamina: 0.45 },
  },
  'lamplight-bream': {
    habitats: ['street-high', 'turning-tide'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.5, stamina: 0.55 },
  },
  'sunday-best': {
    habitats: ['kept-tub'],
    share: 1,
    prefers: { season: ['spring', 'summer'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.5, stamina: 0.55 },
  },
  cellarmaster: {
    habitats: ['cellar-tide'],
    share: 1,
    prefers: { season: ['autumn', 'winter'], bait: ['peeler-crab'] },
    even: ['season'],
    fight: { behaviours: ['diver', 'circler'], tempo: 0.5, stamina: 0.6 },
  },
  'last-order': {
    habitats: ['turning-tide', 'cellar-tide'],
    share: 1,
    prefers: { time: ['day', 'night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'circler'], tempo: 0.62, stamina: 0.7 },
  },
  'nine-fourteen': {
    habitats: ['turning-tide'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'diver'], tempo: 0.64, stamina: 0.7 },
  },
  'sitting-tenant': {
    habitats: ['kept-tub'],
    share: 1,
    prefers: { weather: ['fog', 'rain'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.55, stamina: 0.85 },
  },
};
