import type { FishSecret, RarityId } from '../types.ts';

/**
 * How the fish of a festival are caught (`festivals.ts`), and how often. Server only. Each
 * is there beside what lives in the water anyway: its chance comes out of the Common fish
 * alone, so a festival makes nothing else rarer, and neither luck nor a rod makes it larger.
 * None of them asks for a season, since the game's own goes on as ever.
 */
const june = (
  behaviours: FishSecret['fight']['behaviours'],
  tempo: number,
  stamina: number,
  prefers: FishSecret['prefers'],
): FishSecret => ({
  habitats: ['shut-till-june'],
  share: 1,
  prefers,
  fight: { behaviours, tempo, stamina },
});

export const FESTIVAL_SECRETS: Readonly<Record<string, FishSecret>> = {
  'bucket-and-spadefish': june(['drifter'], 0.34, 0.3, {
    time: ['day', 'dusk'],
    bait: ['lugworm'],
  }),
  'other-flip-flop': june(['sulker'], 0.32, 0.3, { time: ['day', 'dusk'], bait: ['shore-shrimp'] }),
  'sunburnt-sole': june(['sulker', 'darter'], 0.44, 0.5, {
    time: ['day'],
    weather: ['clear'],
    bait: ['shore-shrimp'],
  }),
  'folding-skate': june(['drifter', 'feinter'], 0.48, 0.55, {
    weather: ['wind', 'clear'],
    bait: ['peeler-crab'],
  }),
  'out-of-office': june(['drifter', 'darter'], 0.52, 0.65, {
    time: ['dawn', 'dusk'],
    bait: ['glow-grub'],
  }),
};

/** The chance of one out of all casts in its waters while it lasts. */
export const FESTIVAL_ODDS: Readonly<Partial<Record<RarityId, number>>> = {
  uncommon: 0.1,
  rare: 0.04,
  epic: 0.014,
};
