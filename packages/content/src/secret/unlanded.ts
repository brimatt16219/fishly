import type { FishSecret } from '../types.ts';

const other = (
  prefers: FishSecret['prefers'],
  fight: FishSecret['fight'],
  even?: FishSecret['even'],
): FishSecret => ({
  habitats: ['other-shore'],
  share: 1,
  prefers,
  fight,
  ...(even && { even }),
});

/**
 * How the six fish of the Other Shore are caught. No sky is seen from there, so the hours
 * mean only a little. What a player has lost and told bites before any of them.
 */
export const UNLANDED_SECRETS: Readonly<Record<string, FishSecret>> = {
  'the-small-one': other(
    { bait: ['lugworm'] },
    { behaviours: ['drifter'], tempo: 0.34, stamina: 0.2 },
  ),
  'since-tuesday': other(
    { bait: ['shore-shrimp'] },
    { behaviours: ['drifter', 'sulker'], tempo: 0.44, stamina: 0.36 },
  ),
  'elbow-eel': other(
    { time: ['day', 'dusk'], bait: ['eel-strip'] },
    { behaviours: ['circler', 'darter'], tempo: 0.52, stamina: 0.44 },
    ['time'],
  ),
  'friend-of-a-friend': other(
    { time: ['night', 'dawn'], bait: ['glow-grub'] },
    { behaviours: ['feinter', 'circler'], tempo: 0.56, stamina: 0.6 },
    ['time'],
  ),
  'boat-was-smaller': other(
    { time: ['dusk', 'night'], bait: ['shore-shrimp'] },
    { behaviours: ['diver', 'circler', 'sulker'], tempo: 0.55, stamina: 0.84 },
    ['time'],
  ),
  'the-same-one': other(
    { time: ['night'], bait: ['eel-strip'] },
    { behaviours: ['feinter', 'diver', 'circler'], tempo: 0.6, stamina: 0.95 },
    ['time'],
  ),
};
