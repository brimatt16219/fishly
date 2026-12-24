import type { FishSecret } from '../types.ts';
import { WINCH_SECRETS } from './longLegs.ts';

/**
 * Which traps bring the creatures of the page of Pot Luck: the "water" is the area the
 * trap lies in. They are never on a line, so how they would fight is never asked, and
 * says only that there is nothing to it.
 */
const NO_FIGHT = { behaviours: ['sulker'], tempo: 0, stamina: 0 } as const;

export const POT_LUCK_SECRETS: Readonly<Record<string, FishSecret>> = {
  ...WINCH_SECRETS,
  'potsherd-crab': {
    habitats: ['lanternquay'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: NO_FIGHT,
  },
  'lampwick-prawn': {
    habitats: ['lanternquay'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: NO_FIGHT,
  },
  'kettleback-lobster': {
    habitats: ['lanternquay'],
    share: 1,
    prefers: { season: ['autumn', 'winter'], bait: ['peeler-crab', 'eel-strip'] },
    even: ['season'],
    fight: NO_FIGHT,
  },
  'tile-urchin': {
    habitats: ['coral-steps'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: NO_FIGHT,
  },
  'banister-shrimp': {
    habitats: ['coral-steps'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['glow-grub'] },
    even: ['time'],
    fight: NO_FIGHT,
  },
  'curtsy-scallop': {
    habitats: ['coral-steps'],
    share: 1,
    prefers: { season: ['spring', 'summer'], bait: ['shore-shrimp'] },
    fight: NO_FIGHT,
  },
  'bilge-roller': {
    habitats: ['open-sea'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: NO_FIGHT,
  },
  'compass-crab': {
    habitats: ['open-sea'],
    share: 1,
    prefers: { season: ['autumn', 'winter'], bait: ['peeler-crab'] },
    fight: NO_FIGHT,
  },
  anchorclaw: {
    habitats: ['open-sea'],
    share: 1,
    prefers: { season: ['autumn', 'winter'], bait: ['eel-strip'] },
    even: ['season'],
    fight: NO_FIGHT,
  },
};
