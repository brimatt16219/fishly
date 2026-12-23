// What an hour of fishing is meant to give in each area, and what the main path costs.
// Every number here is a design target to tune, not a measured value.

import {
  BOOK,
  AREAS as CONTENT_AREAS,
  FISH,
  LEVELS,
  RODS,
} from '../../packages/content/src/index.ts';
import { xpToNext as sharedXpToNext } from '../../packages/shared/src/index.ts';

// The level curve is game data; 135 puts the level cap at roughly 650 active hours.
export const LEVEL_CAP = LEVELS.cap;
// XP needed to go from level L to L+1.
export const xpToNext = (L) => sharedXpToNext(L, LEVELS);

// What an average active hour is meant to look like in each area, with every
// multiplier already included. Names and level bands come from the game data.
export const TARGETS = {
  lanternquay: { catchesPerHour: 110, xpPerCatch: 30, coinsPerCatch: 18 },
  'coral-steps': { catchesPerHour: 120, xpPerCatch: 45, coinsPerCatch: 40 },
  'mistmere-fen': { catchesPerHour: 130, xpPerCatch: 65, coinsPerCatch: 90 },
  'emberjaw-caldera': { catchesPerHour: 140, xpPerCatch: 90, coinsPerCatch: 200 },
  'frostspire-reach': { catchesPerHour: 150, xpPerCatch: 120, coinsPerCatch: 450 },
  'stormcrown-isles': { catchesPerHour: 160, xpPerCatch: 150, coinsPerCatch: 1000 },
  'sunken-choir': { catchesPerHour: 170, xpPerCatch: 185, coinsPerCatch: 2200 },
  godsdeep: { catchesPerHour: 180, xpPerCatch: 220, coinsPerCatch: 4500 },
  // Fished beside the areas and at any level, so it is no step of the ladder.
  'open-sea': { catchesPerHour: 110, xpPerCatch: 36, coinsPerCatch: 25 },
  // The small places on the way to Coral Steps and past it, for levels 10 to 38.
  'midway-isles': { catchesPerHour: 120, xpPerCatch: 45, coinsPerCatch: 40 },
  // The small places far out, for levels 25 to 90: between Coral Steps and the Fen.
  'far-isles': { catchesPerHour: 125, xpPerCatch: 55, coinsPerCatch: 60 },
  // Four fish for whoever has solved the long riddle.
  'room-below': { catchesPerHour: 130, xpPerCatch: 65, coinsPerCatch: 90 },
};

export const AREAS = CONTENT_AREAS.filter((area) => area.levels).map((area) => ({
  id: area.id,
  name: area.name,
  from: area.levels.from,
  to: area.levels.to,
  ...TARGETS[area.id],
}));

// An area on the ladder counts as written once it has a Legendary fish. Until then it is
// played with its targets: a few stand-ins, as Emberjaw Caldera has before task 4.10, say
// nothing of what it will bring.
export const isWritten = (areaId) => {
  const local = FISH.filter((species) => species.area === areaId);
  const onLadder = CONTENT_AREAS.some((area) => area.id === areaId && area.levels);
  return onLadder ? local.some(({ rarity }) => rarity === 'legendary') : local.length > 0;
};

// Main-path rod prices, one or two per area.
export const ROD_PRICES = [
  500, 2500, 10000, 30000, 75000, 200000, 400000, 900000, 4000000, 10000000, 25000000, 60000000,
];

// Species mastery: catches of one species needed for each tier.
export const MASTERY_TIERS = BOOK.mastery;
export const SPECIES_AT_LAUNCH = 152;

/**
 * The main rod in hand from a level on, as `pnpm economy` has a player buy them who does not
 * hurry, and the best heat-proof one, for places with lava. The first is given at 20.
 */
const IN_HAND = {
  main: [
    [1, 'driftwood-rod'],
    [4, 'quayside-rod'],
    [8, 'lamplighter-rod'],
    [18, 'stairwright-rod'],
    [27, 'reefheart-rod'],
    [40, 'ferrypole-rod'],
    [52, 'moonrake-rod'],
    [70, 'cradlerail-rod'],
    [85, 'hundredheat-rod'],
  ],
  heatproof: [
    [20, 'pothook-rod'],
    [60, 'toothpick-rod'],
    [70, 'cradlerail-rod'],
    [85, 'hundredheat-rod'],
  ],
};
/** The rods a player of this level has with them: the main one and, if it is another, one for lava. */
export function rodsAt(level) {
  const best = (list) => list.filter(([from]) => from <= level).at(-1)?.[1];
  const ids = new Set([best(IN_HAND.main), best(IN_HAND.heatproof)]);
  return RODS.filter(({ id }) => ids.has(id));
}
