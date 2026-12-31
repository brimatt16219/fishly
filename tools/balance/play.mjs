// Plays the fish that are written through the real rules.
//
// For a rod, a bait, charms and enchants this works out what a cast brings in each of an
// area's waters: over the hours of the day, through the weathers as often as each comes
// and the four seasons alike. Which fish bites, how heavy it is, what it wears and how long
// it takes are worked out exactly, from the same tables the room rolls on (`catchTable`),
// and nothing of it is left to chance. Only the fight is played, by a stand-in player
// (`fights.mjs`), so only that has a spread, and every number says how sure it is.
// A person will differ; the reel has to be tuned by hand.

import { BOOK, FISH, ORCHARD, RARITIES } from '../../packages/content/src/index.ts';
import { CONTENT, SEASONS } from '../../packages/content/src/secret.ts';
import {
  catchTable,
  catchXp,
  coatChances,
  DAY_PARTS,
  gearOf,
  hoursIn,
  mayCastInto,
  outlineShares,
  quickReels,
  rollWait,
  rollWeight,
  saleValue,
  startWeather,
  tellOf,
  turnWeather,
  weatherKind,
} from '../../packages/shared/src/index.ts';
import { averagesOf, heldAs, kindOf, playAtLeast, playUntilSure, sureness } from './fights.mjs';

/** The stand-in player sees the fish a quarter of a second late, in sixtieths. */
const STEADY = 15;
// Seconds of a catch that are neither the wait nor the fight: the cast, the bite and the reveal.
export const OTHER_SECONDS = 5;
// And how much of that is the reveal, which nobody waits for who lets the fish go.
const REVEAL_SECONDS = 2.5;
export const NOTHING = { charms: [] };
/** Gear never makes a Shiny more likely than this (`variants.ts` in packages/shared). */
const MOST_SHINY = 0.1;
/** How often a fish is Shiny over many catches of a species, with the guarantee counted in. */
function shinyRate(chance, guarantee) {
  return chance / (1 - (1 - chance) ** guarantee);
}

/**
 * The weathers over a long time in each half of the day, laid out so that
 * taking every one in turn gives each as often as it comes.
 */
export const SKIES = (() => {
  const skies = { day: [], night: [] };
  let now = startWeather(CONTENT, 1);
  for (let i = 0; i < 2000; i++) {
    const half = i % 2 === 0 ? 'night' : 'day';
    now = turnWeather(CONTENT, now, half, i * 7919 + 13);
    skies[half].push(now.weather);
  }
  return skies;
})();
export const HALF_OF = { dawn: 'day', day: 'day', dusk: 'night', night: 'night' };

/** Gear that does nothing to what a fish wears. */
const PLAIN_GEAR = { coatBoost: 1, coats: [], shiny: 1, blessed: 1 };

/**
 * What variants multiply the average fish's price by at one time of day, in
 * one weather and season, up to the limit, with what the gear adds (`gearOf`).
 */
function variantWorth({ area, time, weather, season }, clean, gear = PLAIN_GEAR, iced = false) {
  const { shiny, blessed, coats } = CONTENT.variants;
  const { rules } = CONTENT;
  const boost = clean ? rules.variants.clean : 1;
  const { effects } = weatherKind(CONTENT.weather, weather);
  const shinyChance = Math.min(
    MOST_SHINY,
    shiny.chance * boost * (effects.shiny ?? 1) * gear.shiny,
  );
  const at = { area, time, weather, season, clean, coatBoost: gear.coatBoost };
  const chances = coatChances(CONTENT, at).map(({ id, chance }) => ({
    price: coats.find((coat) => coat.id === id).price,
    chance,
  }));
  let none = 1 - chances.reduce((sum, coat) => sum + coat.chance, 0);
  // Rolled only for a fish with no coat yet: the bait's, then the rod's, then an enchant's.
  for (const own of gear.coats) {
    const chance = none * own.chance * boost;
    chances.push({ price: coats.find((coat) => coat.id === own.id).price, chance });
    none -= chance;
  }
  // Frozen over at the reel: that coat for certain, but for a dearer one.
  const least = iced ? coats.find((coat) => coat.id === gear.frost.coat).price : 1;
  const pairs = (chance, price) => [
    { chance, price },
    { chance: 1 - chance, price: 1 },
  ];
  let worth = 0;
  for (const s of pairs(shinyRate(shinyChance, shiny.guarantee), shiny.price)) {
    for (const b of pairs(rules.variants.blessed * boost * gear.blessed, blessed.price)) {
      for (const c of [...chances, { chance: none, price: 1 }]) {
        const price = Math.min(
          rules.mostSaleMultiplier,
          s.price * b.price * Math.max(least, c.price),
        );
        worth += s.chance * b.chance * c.chance * price;
      }
    }
  }
  return worth;
}

/** The same over every weather and season, as often as each comes. */
export function averageWorth(area, time, clean) {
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

/** Clean catches in a row that a player is taken to have, for gear that lives by them. */
const STREAK = 6;

/** What a rod, its enchants, a bait and charms come to at a moment, as the game puts them together for a cast. */
const gearIn = (rod, loadout, at, dream) =>
  gearOf(
    { rod, enchants: [], kept: rod.gives?.risk ? RISKED : KEPT, ...loadout, dream },
    { ...at, streak: STREAK },
  );
/**
 * What a rod remembers of a player in the middle of an evening: a heart saved, and nothing lost of
 * late. One that sprouts has two leaves, which is what it comes to over an evening in most waters. One that eats has eaten nothing, for that is another player's rod (`loadout.kept` says else).
 */
const KEPT = { hearts: 1, falls: 0, meals: 0, turns: 0, kinds: ['one', 'another'] };

/** One whose bar narrows clean by clean has come to three, as with four clean catches in five. */
const RISKED = { ...KEPT, turns: 3 };
/** What a rod may dream on a cast, each as often as the others. One that does not dream has the one night. */
const nightsOf = ({ gives }) => (gives?.dreams ? gives.dreams.keys().toArray() : [undefined]);
/** The seasons that a rod is the same rod in: one that is another in each has each by itself. */
const yearsOf = ({ gives }) => (gives?.seasons ? SEASONS.map((one) => [one]) : [SEASONS]);

/** How many casts have the ship of a hand under them, where every catch is clean. */
const shipsOf = ({ hand }) => (hand ? 1 / (hand.ship.clean + 1) : 0);
/**
 * What bites when now and then a cast has a ship under it: the rarest of so many looks. As often
 * as for a player whose every catch is clean, so it is the most that the ship can come to.
 */
function withShip(table, gear) {
  const often = shipsOf(gear);
  if (often === 0) return table;
  const rank = new Map(RARITIES.map(({ id }, i) => [id, i]));
  const upTo = (most) =>
    table.reduce((sum, { fish, chance }) => sum + (rank.get(fish.rarity) <= most ? chance : 0), 0);
  const { looks } = gear.hand.ship;
  return table.map(({ fish, chance }) => {
    const own = rank.get(fish.rarity);
    const [reach, below] = [upTo(own), upTo(own - 1)];
    const lifted = (reach ** looks - below ** looks) / (reach - below);
    return { fish, chance: chance * (1 - often + often * lifted) };
  });
}

/** How often a fish of a species, of the usual size, throws up each of the three splashes. */
const splashesOf = once((species) => {
  const shares = [0, 0, 0];
  for (const roll of ROLLS) {
    const { grams } = rollWeight(species, CONTENT.rules, 'normal', roll, 1, 1);
    shares[tellOf(grams, ['darter'], CONTENT.rules).splash - 1] += 1 / ROLLS.length;
  }
  return shares;
});
/**
 * What bites with a rod that asks which of two shadows is to have the bait (`gives.asks`), for a
 * player who knows nothing of them and takes the bigger one, and the first of two alike.
 */
function withChoice(table, gear) {
  if (!gear.asks) return table;
  const all = [0, 1, 2].map((size) =>
    table.reduce((sum, { fish, chance }) => sum + chance * splashesOf(fish.id, fish)[size], 0),
  );
  return table.map(({ fish, chance }) => ({
    fish,
    chance: splashesOf(fish.id, fish).reduce((sum, share, size) => {
      const smaller = all.slice(0, size).reduce((before, one) => before + one, 0);
      return sum + chance * share * (2 * smaller + all[size]);
    }, 0),
  }));
}

/** What the gold stuck to fish out of lava comes to for each one landed. No rod, bait or variant changes it. */
const { slag } = CONTENT.rules;
const GOLD = slag.chance * ((slag.coins.least + slag.coins.most) / 2);
/** And the coins that the fish of the pool of Undersold have swallowed. */
const { swallowed } = CONTENT.market;
const SWALLOWED = swallowed.chance * ((swallowed.coins.least + swallowed.coins.most) / 2);

/** What casts in Windfall Orchard land among, for a player who goes from tree to tree. */
const GRAFTED = ['apple', 'pear', 'plum', 'apple', 'pear', 'plum', 'golden'];
const FRUIT = [
  ...ORCHARD.trees.flatMap(({ bears }) =>
    (bears === 'grafted' ? GRAFTED : [bears]).map((fruit, _, all) => ({
      share: 1 / all.length,
      now: {
        fruit,
        wait: ORCHARD.wait,
        ...(fruit === 'golden' && { temporaryLuck: ORCHARD.goldenLuck }),
      },
    })),
  ),
  // And now and then a cast that comes too late.
  { share: 1, now: {} },
];
const ANYWHERE = [{ share: 1, now: {} }];
/**
 * Fish one can see (`passers.ts`): seconds it takes to walk or turn to one before the cast.
 * The tables are of a stand-in who casts where they stand, which is as good as it ever was;
 * a job's `looks` is the share of casts that come down beside one (`pnpm places seen`).
 */
export const LOOKS = { walk: 2.5 };
/** Every place a cast may land in, once beside nothing and once beside each outline there is. */
function besides(spots, now, habitat, often) {
  const shares = often > 0 ? outlineShares(CONTENT, { ...now, habitat }) : [];
  if (shares.length === 0) return spots;
  return spots.flatMap((spot) => [
    { ...spot, share: spot.share * (1 - often) },
    ...shares.map(({ id, share }) => ({
      share: spot.share * often * share,
      // Small fry are nearly always a school, and what lives on them is near.
      now: {
        ...spot.now,
        seen: id,
        ...(id === 'fry' && { prey: [id] }),
        wait: Math.min(spot.now.wait ?? 1, CONTENT.passerOdds.wait),
      },
      walk: LOOKS.walk,
      giants: id === 'great' ? CONTENT.passerOdds.greatGives.giants : 1,
    })),
  ]);
}

/** The middles of this many even steps from 0 to 1 stand for a roll. */
const ROLLS = Array.from({ length: 400 }, (_, i) => (i + 0.5) / 400);
const averageOver = (of) => ROLLS.reduce((sum, roll) => sum + of(roll), 0) / ROLLS.length;
/** Works a thing out once for each key. */
function once(work) {
  const known = new Map();
  return (key, ...rest) => {
    if (!known.has(key)) known.set(key, work(...rest));
    return known.get(key);
  };
}

/** Seconds to a bite, on average, by the same rule as the room's. */
const waitOf = once(
  (lure, times) => averageOver((roll) => rollWait(roll, lure, CONTENT.rules, times)) / 1000,
);
/** What a fish of a species sells for on average, with no variant. */
const worthOfPlain = once((species, giants, heavier) => {
  const { tinyChance, giantChance } = CONTENT.rules.weight;
  const often = Math.min(1 - tinyChance, giantChance * giants);
  const at = (size) =>
    averageOver((roll) =>
      saleValue(
        species.pricePerKg,
        rollWeight(species, CONTENT.rules, size, roll, giants, heavier).grams,
        CONTENT.rules,
      ),
    );
  // A roll of 0 is always a Tiny and one just under 1 always a Giant.
  return tinyChance * at(0) + often * at(1 - 1e-9) + (1 - tinyChance - often) * at(tinyChance);
});

/** The game data with the fish of one area only, which is all that a cast there looks at. */
const contentOf = once((areaId) => ({
  ...CONTENT,
  fish: FISH.filter((species) => species.area === areaId),
}));
/** The weathers of each half of the day, with how often each comes. */
const SHARES = Object.fromEntries(
  Object.entries(SKIES).map(([half, skies]) => {
    const often = new Map();
    for (const sky of skies) often.set(sky, (often.get(sky) ?? 0) + 1 / skies.length);
    return [half, [...often]];
  }),
);

/** Sums over casts: what is sure, and what hangs on how a kind of fight goes. */
const newSum = () => ({ xp: 0, coins: 0, landed: 0, clean: 0, busy: 0, fights: new Map() });

/**
 * Everything about a loadout in an area but the fights: what each fish there brings if it
 * is landed and if it is landed cleanly, and how often it comes. A rod that lava burns is
 * played only in the waters that are water.
 *
 * A water may say more of itself than its area does (`places.mjs`): `borrowed` as in a cast
 * (`CatchConditions`) and `poured` too, `wait` as well, for all of the day or by its parts, `open`, the share of
 * each part of the day that it is there, `often`, its casts beside other waters', `walk`, the seconds a cast there takes besides,
 * and `bites`, how its fish bite back.
 */
function layOut({
  area,
  rod,
  loadout = NOTHING,
  wait = 1,
  habitats = area.habitats,
  looks = LOOKS.often,
  letGo,
}) {
  const content = contentOf(area.id, area.id);
  const xpOf = new Map(RARITIES.map(({ id, xp }) => [id, xp]));
  const fresh = newSum();
  const mastered = newSum();
  /** How often each species is on the hook, over all casts. */
  const chances = new Map();
  let casts = 0;
  const put = (sum, weight, species, held, brings, seconds) => {
    // Let go at the bite, for a better one: no fight and no reveal, and nothing in the bag.
    if (letGo?.kinds.includes(species.rarity)) {
      sum.busy += weight * (seconds - REVEAL_SECONDS + letGo.seconds);
      return;
    }
    sum.busy += weight * seconds;
    if (!held) {
      sum.landed += weight;
      sum.clean += weight;
      sum.xp += weight * brings.cleanXp;
      sum.coins += weight * (brings.clean + brings.gold + brings.quickIced);
      return;
    }
    const kind = kindOf(species.id, held, STEADY);
    if (!sum.fights.has(kind)) {
      sum.fights.set(kind, { casts: 0, xp: 0, cleanXp: 0, coins: 0, cleanCoins: 0, iced: 0 });
    }
    const of = sum.fights.get(kind);
    of.casts += weight;
    of.xp += weight * brings.xp;
    of.cleanXp += weight * (brings.cleanXp - brings.xp);
    of.coins += weight * (brings.plain + brings.gold);
    of.cleanCoins += weight * (brings.clean - brings.plain);
    of.iced += weight * brings.iced;
  };
  for (const { id: time } of DAY_PARTS) {
    const nights = nightsOf(rod);
    const moments = SHARES[HALF_OF[time]].flatMap(([weather, often]) =>
      nights.flatMap((dream) =>
        yearsOf(rod).map((seasons) => ({ weather, often: often / nights.length, dream, seasons })),
      ),
    );
    for (const { weather, often, dream, seasons } of moments) {
      const sky = weatherKind(CONTENT.weather, weather);
      const [season] = seasons;
      const at = { area: area.id, time, sky, ...(seasons.length === 1 && { season }) };
      const gear = gearIn(rod, loadout, at, dream);
      if (gear.leaves?.coat) gear.coats.push({ from: 'rod', ...gear.leaves.coat });
      const held = heldAs(gear.stats, gear);
      // A second fish, or the same one again, is worth what the first is, and takes no time of its own.
      // Nor does what a hand that fishes for itself gives with the next catch.
      const more = 1 + gear.second + gear.again + (gear.hand?.chance ?? 0);
      // A helper comes after so many clean catches, so what it brings is counted by them.
      const helped = (gear.helper ? 1 / gear.helper.every : 0) + gear.follows;
      const giants = (sky.effects.giants ?? 1) * gear.giants;
      for (const season of seasons) {
        const now = { area: area.id, time, weather, season };
        const plain = variantWorth(now, false, gear);
        const clean = variantWorth(now, true, gear);
        const iced = gear.frost ? variantWorth(now, true, gear, true) - clean : 0;
        for (const water of habitats) {
          if (!mayCastInto(rod, water.liquid ?? 'water')) continue;
          // What the water lends of its own comes before what the rod or the bait does.
          const borrowed = { ...gear.lends, ...water.borrowed };
          const open =
            (hoursIn(time) * often * (water.open?.[time] ?? 1) * (water.often ?? 1)) /
            SEASONS.length;
          if (open === 0) continue;
          // Where fish bite back the bar is theirs for a while.
          const onHook = water.bites
            ? heldAs(gear.stats, { ...gear, reel: { ...gear.reel, bites: water.bites } })
            : held;
          const gold = water.liquid === 'lava' ? GOLD : area.id === swallowed.area ? SWALLOWED : 0;
          const own = water.wait?.[time] ?? (typeof water.wait === 'number' ? water.wait : 1);
          const times = wait * Math.min(own, CONTENT.quickWaters[water.id] ?? 1);
          const spots = besides(
            water.id === 'windfall-stream' || water.id === 'wild-stream' ? FRUIT : ANYWHERE,
            { ...now, borrowed },
            water.id,
            // Nobody walks to a fish where they all bite sooner as it is.
            times > CONTENT.passerOdds.wait ? looks : 0,
          );
          const all = spots.reduce((sum, { share }) => sum + share, 0);
          for (const { share, now: spot, walk = 0, giants: greatly = 1 } of spots) {
            // Beside a fish that is seen the shorter of the two waits counts.
            const lone = spot.seen ? Math.min(times, spot.wait) : times * (spot.wait ?? 1);
            // They stay beside what their rod leaves in the water, which is there nearly always.
            const wait = gear.leaves ? Math.min(lone, gear.leaves.wait) : lone;
            const seconds = waitOf(`${gear.stats.lure} ${wait}`, gear.stats.lure, wait);
            const plainTable = catchTable(content, {
              ...now,
              habitat: water.id,
              rod: gear.stats,
              gear,
              bait: loadout.bait?.id,
              borrowed,
              ...(water.poured && { poured: water.poured }),
              ...spot,
              // And whoever fishes under a small storm of their own has the luck of it.
              ...((gear.luckier !== 1 || gear.leaves?.luck) && {
                temporaryLuck: (spot.temporaryLuck ?? 1) * gear.luckier * (gear.leaves?.luck ?? 1),
              }),
            });
            const table = withChoice(withShip(plainTable, gear), { asks: rod.gives?.asks });
            // Nothing in this water that the rod can hook: no catch at all.
            if (table.length === 0) continue;
            const weight = (open * share) / all;
            casts += weight;
            for (const { fish, chance } of table) {
              chances.set(fish.id, (chances.get(fish.id) ?? 0) + weight * chance);
              const value =
                more *
                worthOfPlain(
                  `${fish.id} ${giants * greatly} ${gear.heavier}`,
                  fish,
                  giants * greatly,
                  gear.heavier,
                );
              const xp = (isClean) =>
                (more + (isClean ? helped : 0)) *
                catchXp(
                  water.baseXp ?? area.baseXp,
                  xpOf.get(fish.rarity),
                  isClean,
                  CONTENT.rules,
                  gear.xp,
                );
              const brings = {
                xp: xp(false),
                cleanXp: xp(true),
                plain: value * plain,
                clean: value * clean * ((more + helped) / more),
                gold,
                iced: value * iced,
                quickIced: value * iced * (gear.frost?.quick ?? 0),
              };
              const takes = seconds + (water.walk ?? 0) + walk;
              put(fresh, weight * chance, fish, onHook, brings, takes);
              const { multiplier } = BOOK.sale;
              const dearer = {
                ...brings,
                plain: brings.plain * multiplier,
                clean: brings.clean * multiplier,
                iced: brings.iced * multiplier,
                quickIced: brings.quickIced * multiplier,
              };
              // A quick-reeled fish: no fight, always landed, always clean.
              const quick = quickReels(fish.rarity, BOOK.mastery[4], BOOK);
              put(mastered, weight * chance, fish, quick ? undefined : onHook, dearer, takes);
            }
          }
        }
      }
    }
  }
  for (const [id, sum] of chances) chances.set(id, sum / casts);
  for (const sum of [fresh, mastered]) sum.counted = rod.gives?.seventh?.every;
  return { casts, chances, fresh, mastered };
}

/** What an hour brings, and how much of it one fight of each kind moves. */
function settle(sum, casts) {
  let { xp, coins, landed, clean, busy } = sum;
  for (const [kind, of] of sum.fights) {
    const fight = { ...averagesOf(kind) };
    // Every so many fish landed one counts as clean, however it was fought.
    if (sum.counted) fight.clean += (fight.landed - fight.clean) / sum.counted;
    // A second fish in the pocket is worth what the first is.
    const two = 1 + (fight.landed > 0 ? fight.pocketed / fight.landed : 0);
    xp += two * (of.xp * fight.landed + of.cleanXp * fight.clean);
    coins +=
      two * (of.coins * fight.landed + of.cleanCoins * fight.clean) + of.iced * fight.frosted;
    landed += of.casts * fight.landed;
    clean += of.casts * fight.clean;
    busy += of.casts * fight.seconds;
  }
  const seconds = busy / casts + OTHER_SECONDS;
  const parts = (whole, plain, more) =>
    [...sum.fights].map(([kind, of]) => ({
      kind,
      a: of[plain] / whole,
      b: of[more] / whole,
      c: -of.casts / (seconds * casts),
    }));
  return {
    xpPerCast: xp / casts,
    coinsPerCast: coins / casts,
    landed: landed / casts,
    clean: clean / casts,
    seconds,
    castsPerHour: 3600 / seconds,
    xpPerHour: ((xp / casts) * 3600) / seconds,
    coinsPerHour: ((coins / casts) * 3600) / seconds,
    hangsOn: { coins: parts(coins, 'coins', 'cleanCoins'), xp: parts(xp, 'xp', 'cleanXp') },
  };
}

/**
 * Plays every job, each `{ area, rod, loadout?, wait?, habitats?, looks?, letGo? }`, `looks` being
 * the share of casts beside a fish that is seen, and `letGo` the rarities whose bites are left alone
 * with the seconds that costs, until coins and XP an
 * hour are sure to within `sure`, a share of themselves. Gives for each what a player
 * brings home who has mastered nothing (`fresh`), and one with quick-reel and the better
 * price on every species that can have them (`mastered`), and how often each species bites
 * (`chances`). A job in whose waters the rod
 * can hook nothing gives undefined.
 */
export async function playAll(jobs, sure = 0.01) {
  const laid = jobs.map(layOut);
  const both = (what) =>
    laid.map(({ casts, chances, fresh, mastered }) =>
      casts > 0
        ? { chances, fresh: what(fresh, casts), mastered: what(mastered, casts) }
        : undefined,
    );
  await playAtLeast(laid.flatMap(({ fresh }) => [...fresh.fights.keys()]));
  await playUntilSure(
    both(settle).flatMap((one) =>
      one ? [one.fresh, one.mastered].flatMap(({ hangsOn }) => [hangsOn.coins, hangsOn.xp]) : [],
    ),
    sure,
  );
  return both((sum, casts) => {
    const { hangsOn, ...rates } = settle(sum, casts);
    return { ...rates, sure: { coins: sureness(hangsOn.coins), xp: sureness(hangsOn.xp) } };
  });
}

/** How sure the least sure of some results is, to print under a table. */
export function leastSure(results) {
  const each = results.flatMap((one) =>
    one ? [one.fresh, one.mastered].flatMap(({ sure }) => [sure.coins, sure.xp]) : [],
  );
  return `${(100 * Math.max(0, ...each)).toFixed(1)}%`;
}

export function rowOf(rod, rates) {
  return {
    rod,
    xpPerCast: rates.xpPerCast.toFixed(1),
    coinsPerCast: rates.coinsPerCast.toFixed(1),
    landed: `${(100 * rates.landed).toFixed(1)}%`,
    clean: `${Math.round(100 * rates.clean)}%`,
    secondsPerCast: rates.seconds.toFixed(1),
    castsPerHour: Math.round(rates.castsPerHour),
    xpPerHour: Math.round(rates.xpPerHour),
    coinsPerHour: Math.round(rates.coinsPerHour),
  };
}
