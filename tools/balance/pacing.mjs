// First-pass pacing model for Fishly. Run: node tools/balance/pacing.mjs
// Every number here is a design target to tune, not a measured value.
// It answers one question: do the XP curve, coin income and price ladder
// add up to the 500 to 1,000 hour goal in docs/design-bible.md?

import {
  BAGS,
  BOOK,
  AREAS as CONTENT_AREAS,
  FISH,
  LEVELS,
  RODS,
} from '../../packages/content/src/index.ts';
import { CONTENT, SEASONS } from '../../packages/content/src/secret.ts';
import {
  averageGrams,
  coatBoost,
  coatChances,
  DAY_PARTS,
  hallRates,
  hoursIn,
  loadoutStats,
  quickReels,
  rollCatch,
  xpToNext as sharedXpToNext,
  startWeather,
  totalRate,
  turnWeather,
  weatherKind,
} from '../../packages/shared/src/index.ts';
import { PLAYERS, reelStats } from './reel.mjs';

// The level curve is game data; 135 puts the level cap at roughly 650 active hours.
export const LEVEL_CAP = LEVELS.cap;
// XP needed to go from level L to L+1.
export const xpToNext = (L) => sharedXpToNext(L, LEVELS);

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
  // Fished beside the areas and at any level, so it is no step of the ladder.
  'open-sea': { catchesPerHour: 110, xpPerCatch: 36, coinsPerCatch: 25 },
};

export const AREAS = CONTENT_AREAS.filter((area) => area.levels).map((area) => ({
  id: area.id,
  name: area.name,
  from: area.levels.from,
  to: area.levels.to,
  ...TARGETS[area.id],
}));

// Main-path rod prices, one or two per area.
export const ROD_PRICES = [
  500, 2500, 10000, 30000, 75000, 200000, 600000, 1500000, 4000000, 10000000, 25000000, 60000000,
];

// Species mastery: catches of one species needed for each tier.
export const MASTERY_TIERS = BOOK.mastery;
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
// This plays many casts through the real catch rules in packages/shared, for
// each main-path rod, spread over an area's waters and the hours of the day,
// through the weathers as often as each comes and the four seasons alike. Each fish is then fought by a stand-in player (see
// reel.mjs), which gives how often it is landed, how often cleanly, and how
// long the fight takes. A person will differ; the reel has to be tuned by hand.

// The stand-in player: sees the fish a quarter of a second late.
const PLAYER = PLAYERS.find((player) => player.name === 'steady');
// Seconds of a catch that are neither the wait nor the fight: the cast, the bite and the reveal.
const OTHER_SECONDS = 5;
const CASTS = Number(process.env.CASTS ?? 20_000);
/** Casts for each bait, which needs less care than the main table. */
const BAIT_CASTS = Number(process.env.BAIT_CASTS ?? 8_000);
const NOTHING = { charms: [] };
/** How often a fish is Shiny over many catches of a species, with the guarantee counted in. */
function shinyRate(chance, guarantee) {
  return chance / (1 - (1 - chance) ** guarantee);
}

/**
 * The weathers over a long time in each half of the day, laid out so that
 * taking every one in turn gives each as often as it comes.
 */
const SKIES = (() => {
  const skies = { day: [], night: [] };
  let now = startWeather(CONTENT, 1);
  for (let i = 0; i < 2000; i++) {
    const half = i % 2 === 0 ? 'night' : 'day';
    now = turnWeather(CONTENT, now, half, i * 7919 + 13);
    skies[half].push(now.weather);
  }
  return skies;
})();
const HALF_OF = { dawn: 'day', day: 'day', dusk: 'night', night: 'night' };

/**
 * What variants multiply the average fish's price by at one time of day, in
 * one weather and season, up to the limit, with a bait and charms.
 */
function variantWorth({ area, time, weather, season }, clean, loadout = NOTHING, rod = undefined) {
  const { shiny, blessed, coats } = CONTENT.variants;
  const { rules } = CONTENT;
  const boost = clean ? rules.variants.clean : 1;
  const shinyBoost = boost * (weatherKind(CONTENT.weather, weather).effects.shiny ?? 1);
  const at = { area, time, weather, season, clean, coatBoost: coatBoost(loadout) };
  const chances = coatChances(CONTENT, at).map(({ id, chance }) => ({
    price: coats.find((coat) => coat.id === id).price,
    chance,
  }));
  let none = 1 - chances.reduce((sum, coat) => sum + coat.chance, 0);
  for (const own of [loadout.bait?.coat, rod?.coat]) {
    if (!own) continue;
    // Rolled only for a fish with no coat yet, the bait's before the rod's.
    const chance = none * own.chance * boost;
    chances.push({ price: coats.find((coat) => coat.id === own.id).price, chance });
    none -= chance;
  }
  const pairs = (chance, price) => [
    { chance, price },
    { chance: 1 - chance, price: 1 },
  ];
  let worth = 0;
  for (const s of pairs(shinyRate(shiny.chance * shinyBoost, shiny.guarantee), shiny.price)) {
    for (const b of pairs(rules.variants.blessed * boost, blessed.price)) {
      for (const c of [...chances, { chance: none, price: 1 }]) {
        const price = Math.min(rules.mostSaleMultiplier, s.price * b.price * c.price);
        worth += s.chance * b.chance * c.chance * price;
      }
    }
  }
  return worth;
}

/** The same over every weather and season, as often as each comes. */
function averageWorth(area, time, clean) {
  const skies = SKIES[HALF_OF[time]];
  let sum = 0;
  for (const weather of new Set(skies)) {
    const share = skies.filter((entry) => entry === weather).length / skies.length;
    for (const season of SEASONS) {
      sum += (share / SEASONS.length) * variantWorth({ area, time, weather, season }, clean);
    }
  }
  return sum;
}

/** A quick-reeled fish: no fight, always landed, always clean. */
const AT_ONCE = { landed: 1, clean: 1, seconds: 0 };

const newTally = () => ({ xp: 0, coins: 0, landed: 0, clean: 0, busy: 0 });

function count(tally, weight, result, fight, price, worth) {
  tally.busy += weight * (result.waitMs / 1000 + fight.seconds);
  tally.landed += weight * fight.landed;
  tally.clean += weight * fight.clean;
  tally.xp += weight * (fight.landed * result.xp + fight.clean * (result.cleanXp - result.xp));
  const variants = fight.clean * worth.clean + (fight.landed - fight.clean) * worth.plain;
  tally.coins += weight * result.value * price * variants;
}

function rowOf(rod, tally, hours) {
  const seconds = tally.busy / hours + OTHER_SECONDS;
  return {
    rod,
    xpPerCast: (tally.xp / hours).toFixed(1),
    coinsPerCast: (tally.coins / hours).toFixed(1),
    landed: `${((100 * tally.landed) / hours).toFixed(1)}%`,
    clean: `${Math.round((100 * tally.clean) / hours)}%`,
    secondsPerCast: seconds.toFixed(1),
    castsPerHour: Math.round(3600 / seconds),
    xpPerHour: Math.round(((tally.xp / hours) * 3600) / seconds),
    coinsPerHour: Math.round(((tally.coins / hours) * 3600) / seconds),
  };
}

/**
 * Plays `casts` casts in every water and part of the day of an area with one
 * rod, bait and charms: for a player who has mastered nothing, and for one
 * with quick-reel and the better price on every species that can have them.
 */
function play(area, rod, casts, loadout = NOTHING, wait = 1, habitats = area.habitats) {
  const local = FISH.filter((species) => species.area === area.id);
  const rarityOf = new Map(local.map((species) => [species.id, species.rarity]));
  // The same fight for every hour: no charm that wakes at night changes one. A
  // weather that calms the fish or stirs them up does.
  const fights = new Map();
  const fightOf = (fishId, sky) => {
    const key = `${fishId} ${sky.effects.calm ?? 0}`;
    if (!fights.has(key)) {
      const held = { ...rod, stats: loadoutStats(rod.stats, loadout, 'day', sky) };
      fights.set(key, reelStats(fishId, held, PLAYER.reactionSteps));
    }
    return fights.get(key);
  };
  const worths = new Map();
  const worthOf = (now) => {
    const key = `${now.time} ${now.weather} ${now.season}`;
    if (!worths.has(key)) {
      worths.set(key, {
        plain: variantWorth({ area: area.id, ...now }, false, loadout, rod),
        clean: variantWorth({ area: area.id, ...now }, true, loadout, rod),
      });
    }
    return worths.get(key);
  };
  const fresh = newTally();
  const mastered = newTally();
  let hours = 0;
  let seed = 0;
  for (const habitat of habitats) {
    for (const part of DAY_PARTS) {
      const weight = hoursIn(part.id);
      const skies = SKIES[HALF_OF[part.id]];
      for (let i = 0; i < casts; i++) {
        const now = {
          time: part.id,
          weather: skies[i % skies.length],
          season: SEASONS[Math.floor(i / skies.length) % SEASONS.length],
        };
        const sky = weatherKind(CONTENT.weather, now.weather);
        const conditions = {
          area: area.id,
          habitat: habitat.id,
          ...now,
          rod: loadoutStats(rod.stats, loadout, part.id, sky),
          bait: loadout.bait?.id,
          wait,
        };
        const result = rollCatch(CONTENT, conditions, seed++);
        // Nothing in this water that the rod can hook: no catch at all.
        if (!result) continue;
        hours += weight;
        const fight = fightOf(result.fishId, sky);
        const worth = worthOf(now);
        count(fresh, weight, result, fight, 1, worth);
        const quick = quickReels(rarityOf.get(result.fishId), BOOK.mastery[4], BOOK);
        count(mastered, weight, result, quick ? AT_ONCE : fight, BOOK.sale.multiplier, worth);
      }
    }
  }
  return { fresh, mastered, hours };
}

// Each larger bag: what it costs in hours of fishing where its level is
// reached, and how long it takes to fill there. The first is free.
console.log('\nFish bags. Hours are of the target income of the area for that level.');
console.table(
  BAGS.map((bag) => {
    const area = AREAS.find((entry) => bag.level < entry.to) ?? AREAS.at(-1);
    return {
      bag: bag.name,
      holds: bag.holds,
      price: bag.price,
      level: bag.level,
      area: area.name,
      hoursToBuy: (bag.price / (area.catchesPerHour * area.coinsPerCatch)).toFixed(1),
      minutesToFill: Math.round((bag.holds / area.catchesPerHour) * 60),
    };
  }),
);

// What an aquarium earns with plain fish of the usual weight, one of each
// species in tanks of any habitat, for a player who has mastered nothing.
// Later areas are left out until their fish are written.
const written = CONTENT_AREAS.filter((area) => FISH.some((species) => species.area === area.id));
const { income: INCOME } = CONTENT.aquarium;
const hallOf = (areas, withMythics) => {
  const fish = FISH.filter(
    (species) =>
      areas.some((area) => area.id === species.area) &&
      (withMythics || species.rarity !== 'mythic'),
  ).map((species) => ({
    id: species.id,
    fishId: species.id,
    grams: averageGrams(species, CONTENT.rules),
    habitat: '',
  }));
  return totalRate(hallRates(fish, CONTENT, () => 0).values());
};
console.log(
  `\nThe aquarium: what the best ${INCOME.earners} fish earn, the same while the player is away. Hours of fishing are at the target income of the area, or of the furthest one.`,
);
console.table(
  [
    ...written.filter((area) => area.levels).map((area) => [area]),
    ...(written.length > 1 ? [written] : []),
  ].flatMap((areas) =>
    [false, true].map((withMythics) => {
      const { coins, xp } = hallOf(areas, withMythics);
      const { catchesPerHour, coinsPerCatch } =
        TARGETS[areas.filter((area) => area.levels).at(-1).id];
      return {
        fish: `${areas.length > 1 ? 'every area' : areas[0].name}${withMythics ? '' : ', no Mythics'}`,
        coinsPerHour: Math.round(coins),
        xpPerHour: Math.round(xp),
        coinsKept: fmt(coins * INCOME.hours.first),
        hoursOfFishing: ((coins * INCOME.hours.first) / (catchesPerHour * coinsPerCatch)).toFixed(
          1,
        ),
        foodPays: INCOME.foods
          .filter((food) => coins * food.hours * (food.multiplier - 1) > food.price)
          .map((food) => food.name)
          .join(', '),
      };
    }),
  ),
);

// `node pacing.mjs open-sea` plays that area alone.
const only = process.argv[2];
for (const area of CONTENT_AREAS) {
  if (only && area.id !== only) continue;
  const local = FISH.filter((species) => species.area === area.id);
  if (local.length === 0) continue;
  const target = TARGETS[area.id];
  const rows = [];
  // The sea's waters are far apart, so each counts on its own, and with a shoal.
  const best = RODS.filter((entry) => entry.path === 'main').at(-1);
  const waters = area.levels ? [] : area.habitats;
  const byWater = waters.flatMap((habitat) =>
    [1, CONTENT.shoals.wait].map((wait) => {
      const { fresh, hours } = play(area, best, CASTS, NOTHING, wait, [habitat]);
      const { rod: water, ...numbers } = rowOf(habitat.name, fresh, hours);
      return { water: wait === 1 ? water : `${water}, in a shoal`, ...numbers };
    }),
  );
  // What this area sells, and the main path up to it.
  const here = RODS.filter((entry) => entry.path === 'main' || entry.soldIn === area.id);
  for (const rod of here) {
    const { fresh, mastered, hours } = play(area, rod, CASTS);
    rows.push(rowOf(rod.name, fresh, hours), rowOf(`${rod.name}, all mastered`, mastered, hours));
  }
  console.log(
    `\n${area.name}: ${local.length} fish written, played through the catch rules and the reel.`,
  );
  console.table(rows);
  if (byWater.length > 0) {
    console.log(`\nEach water with the ${best.name}.`);
    console.table(byWater);
  }
  console.log(
    `Targets: ${target.xpPerCatch} XP and ${target.coinsPerCatch} coins a catch, ${target.catchesPerHour} catches an hour.`,
  );
  const day = (clean) =>
    DAY_PARTS.reduce(
      (sum, part) => sum + (hoursIn(part.id) / 24) * averageWorth(area.id, part.id, clean),
      0,
    );
  console.log(
    `Variants are in the coins above. They add ${((day(false) - 1) * 100).toFixed(1)}% to the average fish's price, ${((day(true) - 1) * 100).toFixed(1)}% on a clean catch.`,
  );

  // Each bait beside none, with every main-path rod but the first. Coins are
  // after paying for the bait, a piece for each cast.
  for (const rod of RODS.filter((entry) => entry.path === 'main').slice(1)) {
    const table = [undefined, ...CONTENT.baits].map((bait) => {
      const loadout = bait ? { bait, charms: [] } : NOTHING;
      const { fresh, hours } = play(area, rod, BAIT_CASTS, loadout);
      const seconds = fresh.busy / hours + OTHER_SECONDS;
      const perHour = 3600 / seconds;
      const coins = fresh.coins / hours - (bait?.price ?? 0);
      return {
        bait: bait?.name ?? 'none',
        price: bait?.price ?? 0,
        coinsPerCast: (fresh.coins / hours).toFixed(1),
        castsPerHour: Math.round(perHour),
        xpPerHour: Math.round((fresh.xp / hours) * perHour),
        coinsPerHour: Math.round(coins * perHour),
      };
    });
    console.log(`\nBait with the ${rod.name}, in ${area.name}. Coins are after paying for it.`);
    console.table(table);
  }
}
