import type { FishSecret } from '../types.ts';

/** How the fish of the Plughole are caught (`src/undertow.ts`). */
export const PLUGHOLE_SECRETS: Readonly<Record<string, FishSecret>> = {
  'topple-dace': {
    habitats: ['falls-top', 'falls-middle', 'falls-low'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.3, stamina: 0.3 },
  },
  'spout-gudgeon': {
    habitats: ['falls-middle', 'falls-low'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.31, stamina: 0.32 },
  },
  'overflow-bream': {
    habitats: ['falls-top', 'falls-middle'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    fight: { behaviours: ['diver', 'drifter'], tempo: 0.46, stamina: 0.52 },
  },
  'u-bend-eel': {
    habitats: ['falls-middle', 'falls-low', 'falls-top'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.48, stamina: 0.52 },
  },
  'soap-dish-skate': {
    habitats: ['falls-top', 'falls-low'],
    share: 1,
    prefers: { time: ['day', 'dusk'], weather: ['clear', 'rain'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['skater', 'drifter'], tempo: 0.55, stamina: 0.78 },
  },
  'cataract-char': {
    habitats: ['falls-middle', 'falls-top', 'falls-low'],
    share: 1,
    prefers: { time: ['dawn', 'night'], weather: ['rain', 'storm'], bait: ['peeler-crab'] },
    fight: { behaviours: ['leaper', 'darter'], tempo: 0.6, stamina: 0.8 },
  },
  'gargle-gurnard': {
    habitats: ['falls-low', 'falls-middle', 'falls-top'],
    share: 1,
    prefers: {
      weather: ['rain', 'storm'],
      bait: ['peeler-crab'],
    },
    fight: { behaviours: ['swaller', 'thrasher'], tempo: 0.6, stamina: 0.9 },
  },
  'the-long-gargle': {
    habitats: ['falls-low'],
    share: 1,
    prefers: {
      weather: ['storm', 'fog'],
      bait: ['eel-strip'],
    },
    fight: { behaviours: ['diver', 'circler', 'thrasher'], tempo: 0.66, stamina: 0.98 },
  },
  'tidemark-tench': {
    habitats: ['plug-bed'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.3, stamina: 0.33 },
  },
  'hairpin-loach': {
    habitats: ['plug-bed'],
    share: 1,
    prefers: { time: ['day', 'night'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.5, stamina: 0.5 },
  },
  'lost-washer': {
    habitats: ['plug-bed'],
    share: 1,
    prefers: {
      weather: ['clear', 'wind'],
      bait: ['peeler-crab'],
    },
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.56, stamina: 0.8 },
  },
  'the-other-plug': {
    habitats: ['plug-bed'],
    share: 1,
    prefers: {
      weather: ['rain', 'fog'],
      bait: ['eel-strip'],
    },
    fight: { behaviours: ['sulker', 'swaller', 'circler'], tempo: 0.6, stamina: 0.98 },
  },
};
