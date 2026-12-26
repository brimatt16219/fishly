import type { FishSecret } from '../types.ts';

/**
 * How the four fish under the window of the Unpaid Bill are caught, for the
 * server alone. One sees out of that window, so the hour and the weather count.
 */
const habitats = ['long-drop'] as const;

export const UNPAID_BILL_SECRETS: Readonly<Record<string, FishSecret>> = {
  'slate-herring': {
    habitats,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.46, stamina: 0.3 },
  },
  'overslept-eel': {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'feinter'], tempo: 0.5, stamina: 0.55 },
  },
  'tablecloth-ray': {
    habitats,
    share: 1,
    prefers: { weather: ['fog', 'rain'], bait: ['peeler-crab'] },
    fight: { behaviours: ['drifter', 'circler', 'diver'], tempo: 0.56, stamina: 0.8 },
  },
  quittance: {
    habitats,
    share: 1,
    prefers: { time: ['night'], weather: ['fog'], bait: ['eel-strip'] },
    fight: {
      behaviours: ['circler', 'sulker', 'thrasher'],
      tempo: 0.62,
      stamina: 1,
      own: 'settling-up',
    },
  },
};
