import type { FishSecret } from '../types.ts';

/** How the fish of the Upright Fleet are caught (`src/undertow.ts`). */
export const FLEET_SECRETS: Readonly<Record<string, FishSecret>> = {
  'ballast-bream': {
    habitats: ['fleet-dark', 'galley-window', 'cabin-window', 'hold-window', 'dressed-fleet'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.31, stamina: 0.33 },
  },
  'cork-jacket-cod': {
    habitats: ['fleet-dark', 'hold-window', 'cabin-window'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.3, stamina: 0.31 },
  },
  'ladle-goby': {
    habitats: ['galley-window', 'fleet-dark'],
    share: 1,
    prefers: { time: ['dawn', 'day', 'dusk'], bait: ['peeler-crab'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.46, stamina: 0.5 },
  },
  'stockpot-grouper': {
    habitats: ['galley-window'],
    share: 1,
    prefers: {
      weather: ['clear', 'rain'],
      bait: ['peeler-crab'],
    },
    fight: { behaviours: ['swaller', 'thrasher'], tempo: 0.5, stamina: 0.84 },
  },
  'nightcap-cardinal': {
    habitats: ['cabin-window'],
    share: 1,
    prefers: { time: ['dawn', 'day', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.47, stamina: 0.5 },
  },
  'captains-table-turbot': {
    habitats: ['cabin-window'],
    share: 1,
    prefers: {
      weather: ['fog', 'wind'],
      bait: ['peeler-crab'],
    },
    fight: { behaviours: ['feinter', 'diver'], tempo: 0.54, stamina: 0.8 },
  },
  'stowaway-sole': {
    habitats: ['hold-window'],
    share: 1,
    prefers: { time: ['dusk', 'night', 'dawn'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.46, stamina: 0.52 },
  },
  'manifest-moray': {
    habitats: ['hold-window'],
    share: 1,
    prefers: {
      weather: ['rain', 'storm'],
      bait: ['eel-strip'],
    },
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.52, stamina: 0.84 },
  },
  'upstanding-sturgeon': {
    habitats: ['fleet-dark', 'galley-window', 'cabin-window', 'hold-window', 'dressed-fleet'],
    share: 1,
    prefers: {
      weather: ['fog', 'storm'],
      bait: ['peeler-crab'],
    },
    fight: { behaviours: ['diver', 'leaper'], tempo: 0.58, stamina: 0.9 },
  },
  'all-flags-flying': {
    habitats: ['dressed-fleet'],
    share: 1,
    prefers: {
      weather: ['clear', 'wind'],
      bait: ['eel-strip'],
    },
    fight: { behaviours: ['leaper', 'circler', 'thrasher'], tempo: 0.66, stamina: 0.98 },
  },
};
