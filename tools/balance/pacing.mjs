// First-pass pacing model for Fishly. Run: node tools/balance/pacing.mjs
// Every number here is a design target to tune, not a measured value.
// It answers one question: do the XP curve, coin income and price ladder
// add up to the 500 to 1,000 hour goal in docs/design-bible.md?

import { AREAS as CONTENT_AREAS, FISH, RARITIES } from '../../packages/content/src/index.ts';
import { CATCH_ODDS, FISH_SECRETS } from '../../packages/content/src/secret.ts';

export const LEVEL_CAP = 300;
// Scales the whole XP curve. 135 puts the level cap at roughly 650 active hours.
const K = 135;
// XP needed to go from level L to L+1.
export const xpToNext = (L) => Math.round(K * (L + (L * L) / 100));

// What an average active hour is meant to look like in each area, with every
// multiplier already included. Names and level bands come from the game data.
const TARGETS = {
  lanternquay: { catchesPerHour: 110, xpPerCatch: 30, coinsPerCatch: 18 },
  'coral-steps': { catchesPerHour: 120, xpPerCatch: 45, coinsPerCatch: 40 },
  'mistmere-fen': { catchesPerHour: 130, xpPerCatch: 65, coinsPerCatch: 90 },
  'emberjaw-caldera': { catchesPerHour: 140, xpPerCatch: 90, coinsPerCatch: 200 },
  'frostspire-reach': { catchesPerHour: 150, xpPerCatch: 120, coinsPerCatch: 450 },
  'stormcrown-isles': { catchesPerHour: 160, xpPerCatch: 150, coinsPerCatch: 1000 },
  'sunken-choir': { catchesPerHour: 170, xpPerCatch: 185, coinsPerCatch: 2200 },
  godsdeep: { catchesPerHour: 180, xpPerCatch: 220, coinsPerCatch: 4500 },
};

export const AREAS = CONTENT_AREAS.map((area) => ({
  id: area.id,
  name: area.name,
  from: area.levels.from,
  to: area.levels.to,
  ...TARGETS[area.id],
}));

// Main-path rod prices, one or two per area.
export const ROD_PRICES = [
  500, 2500, 8000, 25000, 75000, 200000, 600000, 1500000, 4000000, 10000000, 25000000, 60000000,
];

// Species mastery: catches of one species needed for each tier.
export const MASTERY_TIERS = [10, 50, 200, 750, 2500];
export const SPECIES_AT_LAUNCH = 152;

const fmt = (n) => Math.round(n).toLocaleString('en-US');

let totalHours = 0,
  totalXp = 0,
  totalCoins = 0,
  totalCatches = 0;
const rows = [];
for (const a of AREAS) {
  let xp = 0;
  for (let L = a.from; L < a.to; L++) xp += xpToNext(L);
  const hours = xp / (a.catchesPerHour * a.xpPerCatch);
  const coins = hours * a.catchesPerHour * a.coinsPerCatch;
  totalHours += hours;
  totalXp += xp;
  totalCoins += coins;
  totalCatches += hours * a.catchesPerHour;
  rows.push({
    area: a.name,
    levels: `${a.from}-${a.to}`,
    xp: fmt(xp),
    hours: hours.toFixed(0),
    cumulativeHours: totalHours.toFixed(0),
    coinsPerHour: fmt(a.catchesPerHour * a.coinsPerCatch),
    coinsEarned: fmt(coins),
  });
}
console.table(rows);
console.log(
  `Level ${LEVEL_CAP}: ${fmt(totalXp)} XP, ${totalHours.toFixed(0)} active hours, ${fmt(totalCatches)} catches, ${fmt(totalCoins)} coins earned from fish.`,
);

let half = 0,
  acc = 0;
for (let L = 1; L < LEVEL_CAP; L++) {
  acc += xpToNext(L);
  if (!half && acc >= totalXp / 2) half = L + 1;
}
console.log(`Half of the total XP is reached at level ${half}.`);

const rods = ROD_PRICES.reduce((s, p) => s + p, 0);
console.log(
  `Main-path rods cost ${fmt(rods)} coins in total, ${((100 * rods) / totalCoins).toFixed(0)}% of fish income.`,
);

const perSpecies = MASTERY_TIERS[MASTERY_TIERS.length - 1];
console.log(
  `Full mastery of all ${SPECIES_AT_LAUNCH} species: ${fmt(perSpecies * SPECIES_AT_LAUNCH)} catches, about ${fmt((perSpecies * SPECIES_AT_LAUNCH) / 160)} hours at 160 catches an hour.`,
);
console.log(
  `Tier 3 mastery (${MASTERY_TIERS[2]} catches) of every species: ${fmt(MASTERY_TIERS[2] * SPECIES_AT_LAUNCH)} catches, about ${fmt((MASTERY_TIERS[2] * SPECIES_AT_LAUNCH) / 160)} hours.`,
);

// ---------------------------------------------------------------------------
// The fish that are written, against the targets above.
//
// A plain catch: the middle of the weight range, no variant, every fish at its
// ordinary share whatever the hour or weather, and a rod strong enough for all
// of them. Task 1.2 replaces this with the real catch formulas.

// Share of catches assumed to be clean, which pays 1.5 times the XP.
const CLEAN_SHARE = 0.5;
const CLEAN_BONUS = 1.5;

for (const area of CONTENT_AREAS) {
  const local = FISH.filter((species) => species.area === area.id);
  if (local.length === 0) continue;
  const target = TARGETS[area.id];
  const waters = [];
  for (const habitat of area.habitats) {
    const here = local.filter((species) => FISH_SECRETS[species.id].habitats.includes(habitat.id));
    // A rarity with no fish in this water gives its chance to the others.
    const present = RARITIES.filter((rarity) =>
      here.some((species) => species.rarity === rarity.id),
    );
    const total = present.reduce((sum, rarity) => sum + CATCH_ODDS.tiers[rarity.id].chance, 0);
    let xp = 0;
    let coins = 0;
    for (const rarity of present) {
      const chance = CATCH_ODDS.tiers[rarity.id].chance / total;
      const tier = here.filter((species) => species.rarity === rarity.id);
      const shares = tier.reduce((sum, species) => sum + FISH_SECRETS[species.id].share, 0);
      xp += chance * area.baseXp * rarity.xp;
      for (const species of tier) {
        const middle = (species.weight.min + species.weight.max) / 2;
        coins += chance * (FISH_SECRETS[species.id].share / shares) * middle * species.pricePerKg;
      }
    }
    waters.push({ water: habitat.name, fish: here.length, xp, coins });
  }
  const average = (key) => waters.reduce((sum, water) => sum + water[key], 0) / waters.length;
  const cleanXp = average('xp') * (1 + CLEAN_SHARE * (CLEAN_BONUS - 1));
  console.log(`\n${area.name}: ${local.length} fish written.`);
  console.table(
    waters.map((water) => ({
      water: water.water,
      fish: water.fish,
      xpPerCatch: water.xp.toFixed(1),
      coinsPerCatch: water.coins.toFixed(1),
    })),
  );
  console.log(
    `Plain catch, averaged over its waters: ${average('xp').toFixed(1)} XP and ${average('coins').toFixed(1)} coins.`,
  );
  console.log(
    `With half of catches clean: ${cleanXp.toFixed(1)} XP against a target of ${target.xpPerCatch}. Coins target: ${target.coinsPerCatch}, which must also cover variants.`,
  );
}
