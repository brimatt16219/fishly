import type { FishSecret } from '../types.ts';

/** How the animals of the cold and the sea pull (`seaAnimals.ts`): for the fun of it, and never hard. */
const plays = (
  behaviours: FishSecret['fight']['behaviours'],
  tempo: number,
  stamina: number,
  prefers: FishSecret['prefers'],
): FishSecret => ({
  habitats: ['only-looking-in'],
  share: 1,
  prefers,
  fight: { behaviours, tempo, stamina },
});

export const SEA_ANIMAL_SECRETS: Readonly<Record<string, FishSecret>> = {
  'drift-seal': plays(['circler', 'drifter'], 0.5, 0.6, {
    time: ['dawn', 'day'],
    bait: ['shore-shrimp'],
  }),
  'ice-edge-walrus': plays(['circler', 'diver'], 0.5, 0.8, {
    time: ['day', 'dusk'],
    bait: ['peeler-crab'],
  }),
  'ledge-penguin': plays(['darter', 'circler'], 0.55, 0.5, {
    time: ['dawn', 'day'],
    bait: ['shore-shrimp'],
  }),
  'meadow-manatee': plays(['circler', 'drifter'], 0.4, 0.8, {
    time: ['dusk', 'night'],
    bait: ['lugworm'],
  }),
  'bow-dolphin': plays(['leaper', 'circler'], 0.6, 0.6, {
    time: ['dawn', 'day'],
    bait: ['eel-strip'],
  }),
};

/** The chance of one with each cast into its water at its hours. It only ever takes a Common fish's place. */
export const SEA_ANIMAL_CHANCE = 1 / 120;
