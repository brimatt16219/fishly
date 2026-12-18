// First-pass pacing model for Fishly. Run: node tools/balance/pacing.mjs
// Every number here is a design target to tune, not a measured value.
// It answers one question: do the XP curve, coin income and price ladder
// add up to the 500 to 1,000 hour goal in docs/design-bible.md?

export const LEVEL_CAP = 300;
// Scales the whole XP curve. 135 puts the level cap at roughly 650 active hours.
const K = 135;
// XP needed to go from level L to L+1.
export const xpToNext = (L) => Math.round(K * (L + (L * L) / 100));

// One row per launch area: the level band a player spends there, and what
// an average active hour looks like (all multipliers already included).
export const AREAS = [
  { name: 'Lanternquay', from: 1, to: 15, catchesPerHour: 110, xpPerCatch: 30, coinsPerCatch: 18 },
  { name: 'Coral Steps', from: 15, to: 35, catchesPerHour: 120, xpPerCatch: 45, coinsPerCatch: 40 },
  {
    name: 'Mistmere Fen',
    from: 35,
    to: 60,
    catchesPerHour: 130,
    xpPerCatch: 65,
    coinsPerCatch: 90,
  },
  {
    name: 'Emberjaw Caldera',
    from: 60,
    to: 95,
    catchesPerHour: 140,
    xpPerCatch: 90,
    coinsPerCatch: 200,
  },
  {
    name: 'Frostspire Reach',
    from: 95,
    to: 135,
    catchesPerHour: 150,
    xpPerCatch: 120,
    coinsPerCatch: 450,
  },
  {
    name: 'Stormcrown Isles',
    from: 135,
    to: 180,
    catchesPerHour: 160,
    xpPerCatch: 150,
    coinsPerCatch: 1000,
  },
  {
    name: 'The Sunken Choir',
    from: 180,
    to: 235,
    catchesPerHour: 170,
    xpPerCatch: 185,
    coinsPerCatch: 2200,
  },
  {
    name: 'The Godsdeep',
    from: 235,
    to: 300,
    catchesPerHour: 180,
    xpPerCatch: 220,
    coinsPerCatch: 4500,
  },
];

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
