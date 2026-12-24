import type { FishSecret } from '../types.ts';

/** A fish of the caves: no sky is seen down there, so a bait is what most of them wish for. */
const below = (
  habitats: readonly string[],
  bait: string,
  fight: FishSecret['fight'],
  time?: FishSecret['prefers']['time'],
): FishSecret => ({
  habitats: [...habitats],
  share: 1,
  prefers: { bait: [bait], ...(time && { time }) },
  fight,
});

/**
 * How the fish of the caves under the old islands are caught. Those of the
 * First Rods are fought with a Driftwood Rod, which helps nobody: they are
 * heavy and slow, and none is quicker than a new player can follow.
 */
export const ONE_ROOT_SECRETS: Readonly<Record<string, FishSecret>> = {
  snuffback: below(['first-water'], 'lugworm', {
    behaviours: ['drifter', 'sulker'],
    tempo: 0.3,
    stamina: 0.4,
  }),
  'bygone-bream': below(['first-water'], 'shore-shrimp', {
    behaviours: ['circler', 'drifter'],
    tempo: 0.35,
    stamina: 0.5,
  }),
  taperwhisker: below(
    ['first-water'],
    'glow-grub',
    { behaviours: ['sulker', 'diver'], tempo: 0.4, stamina: 0.65 },
    ['dusk', 'night'],
  ),
  'old-hundredth': below(['first-water'], 'peeler-crab', {
    behaviours: ['drifter', 'thrasher', 'sulker'],
    tempo: 0.42,
    stamina: 0.85,
  }),
};
