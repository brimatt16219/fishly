import type { FishSecret, RarityId } from '../types.ts';

/**
 * How the fish of a festival are caught (`festivals.ts`), and how often. Server only. Each
 * is there beside what lives in the water anyway: its chance comes out of the Common fish
 * alone, so a festival makes nothing else rarer, and neither luck nor a rod makes it larger.
 * None of them asks for a season, since the game's own goes on as ever.
 */
const at =
  (water: string) =>
  (
    behaviours: FishSecret['fight']['behaviours'],
    tempo: number,
    stamina: number,
    prefers: FishSecret['prefers'],
  ): FishSecret => ({
    habitats: [water],
    share: 1,
    prefers,
    fight: { behaviours, tempo, stamina },
  });
const june = at('shut-till-june');
const knocks = at('whos-there');
const supper = at('seconds');
const wool = at('little-muffling');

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
  'knocking-gurnard': knocks(['darter'], 0.34, 0.3, { time: ['dusk', 'night'], bait: ['lugworm'] }),
  'somebody-in-a-sheet': knocks(['drifter'], 0.34, 0.3, {
    time: ['night'],
    bait: ['shore-shrimp'],
  }),
  'pumpkin-lumpsucker': knocks(['sulker', 'darter'], 0.44, 0.5, {
    time: ['dusk', 'dawn'],
    bait: ['peeler-crab'],
  }),
  'creaking-hinge': knocks(['darter', 'feinter'], 0.48, 0.55, {
    time: ['night'],
    weather: ['wind', 'rain'],
    bait: ['lugworm'],
  }),
  'nobody-there': knocks(['drifter', 'feinter'], 0.52, 0.65, {
    time: ['night'],
    weather: ['fog'],
    bait: ['glow-grub'],
  }),
  'offered-again': supper(['drifter'], 0.34, 0.32, { time: ['day', 'dusk'], bait: ['lugworm'] }),
  'gravy-goby': supper(['darter'], 0.34, 0.28, { time: ['dusk', 'night'], bait: ['shore-shrimp'] }),
  'crusted-turbot': supper(['sulker', 'darter'], 0.44, 0.52, {
    time: ['dusk'],
    bait: ['peeler-crab'],
  }),
  'reach-across-eel': supper(['darter', 'feinter'], 0.48, 0.55, {
    time: ['night'],
    weather: ['rain', 'wind'],
    bait: ['lugworm'],
  }),
  'late-guest': supper(['darter', 'drifter'], 0.52, 0.66, {
    time: ['dusk', 'night'],
    bait: ['glow-grub'],
  }),
  'muffled-ling': wool(['drifter'], 0.34, 0.32, { time: ['dusk', 'night'], bait: ['lugworm'] }),
  'itchy-jumper': wool(['darter'], 0.36, 0.28, { time: ['day'], bait: ['shore-shrimp'] }),
  'snowed-under': wool(['sulker', 'darter'], 0.44, 0.5, {
    time: ['dawn', 'day'],
    weather: ['fog', 'clear'],
    bait: ['shore-shrimp'],
  }),
  'one-size-wrasse': wool(['darter', 'feinter'], 0.48, 0.54, {
    time: ['day'],
    bait: ['peeler-crab'],
  }),
  'twenty-fifth-door': wool(['drifter', 'darter'], 0.52, 0.65, {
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
