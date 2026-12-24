// First-pass pacing model for Fishly. Run: node tools/balance/pacing.mjs
// Every number here is a design target to tune, not a measured value.
// It answers one question: do the XP curve, coin income and price ladder
// add up to the 500 to 1,000 hour goal in docs/design-bible.md?

import {
  BAGS,
  AREAS as CONTENT_AREAS,
  FISH,
  pageOf,
  RODS,
} from '../../packages/content/src/index.ts';
import { CONTENT } from '../../packages/content/src/secret.ts';
import {
  averageGrams,
  DAY_PARTS,
  hallRates,
  hoursIn,
  totalRate,
} from '../../packages/shared/src/index.ts';
import { averageWorth, leastSure, NOTHING, playAll, rowOf } from './play.mjs';
import {
  AREAS,
  isWritten,
  LEVEL_CAP,
  MASTERY_TIERS,
  ROD_PRICES,
  SPECIES_SO_FAR,
  TARGETS,
  xpToNext,
} from './targets.mjs';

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
  `Full mastery of all ${SPECIES_SO_FAR} species: ${fmt(perSpecies * SPECIES_SO_FAR)} catches, about ${fmt((perSpecies * SPECIES_SO_FAR) / 160)} hours at 160 catches an hour.`,
);
console.log(
  `Tier 3 mastery (${MASTERY_TIERS[2]} catches) of every species: ${fmt(MASTERY_TIERS[2] * SPECIES_SO_FAR)} catches, about ${fmt((MASTERY_TIERS[2] * SPECIES_SO_FAR) / 160)} hours.`,
);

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
const written = CONTENT_AREAS.filter((area) => isWritten(area.id));
const { income: INCOME } = CONTENT.aquarium;
const hallOf = (areas, withMythics) => {
  // Nobody lives off a wonder, so none is counted.
  const fish = areas
    .flatMap(({ id }) => pageOf(FISH, id))
    .filter(({ rarity }) => withMythics || rarity !== 'mythic')
    .map((species) => ({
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

// `pnpm pacing open-sea` plays that area alone, `pnpm pacing none` no fish at all, and
// `pnpm pacing open-sea every` tries each bait with every main rod, not only the last two.
const only = process.argv[2];
const everyRod = process.argv[3] === 'every';
// A flower's visitor comes once for hours of growing (`cinderbloom.ts`): no hour of fishing is spent there.
const ONCE = CONTENT.beds.flowers.map(({ habitat }) => habitat);
const mainRods = RODS.filter((entry) => entry.path === 'main');
/** Printed under each table: only the fights are left to chance. */
const howSure = (played) =>
  `Coins and XP are out by less than ${leastSure(played)}, 19 times of 20.`;
for (const written of CONTENT_AREAS) {
  const area = {
    ...written,
    habitats: written.habitats.filter(({ id }) => !ONCE.includes(id)),
  };
  if (only && area.id !== only) continue;
  const local = pageOf(FISH, area.id);
  // What comes only from a trap is on no hook.
  if (local.length === 0 || area.id === CONTENT.traps.only.area) continue;
  const target = TARGETS[area.id];
  // The sea's waters are far apart, so each counts on its own, and with a shoal. Lava is a
  // choice too, for it takes another rod.
  const best = mainRods.at(-1);
  const lava = area.habitats.some(({ liquid }) => liquid);
  const waters = area.levels && !lava ? [] : area.habitats;
  const his = CONTENT.sleeper.area === area.id;
  const sooner = his ? CONTENT.sleeper.wait : CONTENT.shoals.wait;
  const when = his ? 'as he sighs' : 'in a shoal';
  // What this area sells, the main path up to it, what guilds sell, and every rod for lava.
  const here = RODS.filter(
    (entry) =>
      entry.path === 'main' ||
      entry.path === 'guild' ||
      entry.soldIn === area.id ||
      (lava && entry.heatproof),
  );
  const rods = await playAll(here.map((rod) => ({ area, rod })));
  console.log(
    `\n${area.name}: ${local.length} fish written, played through the catch rules and the reel.`,
  );
  console.table(
    here.flatMap((rod, i) => {
      const where = lava && !rod.heatproof ? ' (shore)' : '';
      return [
        rowOf(rod.name + where, rods[i].fresh),
        rowOf(`${rod.name}${where}, all mastered`, rods[i].mastered),
      ];
    }),
  );
  console.log(howSure(rods));
  if (waters.length > 0) {
    const asked = waters.flatMap((habitat) =>
      [1, sooner].map((wait) => ({ area, rod: best, wait, habitats: [habitat] })),
    );
    const played = await playAll(asked);
    console.log(`\nEach water with the ${best.name}.`);
    console.table(
      asked.flatMap(({ wait, habitats: [{ name }] }, i) => {
        // A water that is only there now and then, such as a pour, has nothing at any other time.
        if (!played[i]) return [];
        const { rod: water, ...numbers } = rowOf(name, played[i].fresh);
        return [{ water: wait === 1 ? water : `${water}, ${when}`, ...numbers }];
      }),
    );
    console.log(howSure(played));
  }
  // A region of small places has none: it is a choice beside the big areas.
  if (target) {
    console.log(
      `Targets: ${target.xpPerCatch} XP and ${target.coinsPerCatch} coins a catch, ${target.catchesPerHour} catches an hour.`,
    );
  }
  const day = (clean) =>
    DAY_PARTS.reduce(
      (sum, part) => sum + (hoursIn(part.id) / 24) * averageWorth(area.id, part.id, clean),
      0,
    );
  console.log(
    `Variants are in the coins above. They add ${((day(false) - 1) * 100).toFixed(1)}% to the average fish's price, ${((day(true) - 1) * 100).toFixed(1)}% on a clean catch.`,
  );

  // Each bait beside none. Coins are after paying for the bait, a piece for each cast.
  for (const rod of everyRod ? mainRods.slice(1) : mainRods.slice(-2)) {
    const baits = [undefined, ...CONTENT.baits];
    const played = await playAll(
      baits.map((bait) => ({ area, rod, ...(bait && { loadout: { ...NOTHING, bait } }) })),
    );
    const table = baits.map((bait, i) => {
      const { coinsPerCast, castsPerHour, xpPerHour } = played[i].fresh;
      const price = bait?.price ?? 0;
      return {
        bait: bait?.name ?? 'none',
        price,
        coinsPerCast: coinsPerCast.toFixed(1),
        castsPerHour: Math.round(castsPerHour),
        xpPerHour: Math.round(xpPerHour),
        coinsPerHour: Math.round((coinsPerCast - price) * castsPerHour),
      };
    });
    console.log(`\nBait with the ${rod.name}, in ${area.name}. Coins are after paying for it.`);
    console.table(table);
    console.log(howSure(played));
  }
}
