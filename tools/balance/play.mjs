// Plays the fish that are written through the real rules.
//
// This plays many casts through the real catch rules in packages/shared, for
// each main-path rod, spread over an area's waters and the hours of the day,
// through the weathers as often as each comes and the four seasons alike. Each fish is then fought by a stand-in player (see
// reel.mjs), which gives how often it is landed, how often cleanly, and how
// long the fight takes. A person will differ; the reel has to be tuned by hand.

import { BOOK, FISH, ORCHARD } from '../../packages/content/src/index.ts';
import { CONTENT, SEASONS } from '../../packages/content/src/secret.ts';
import {
  coatChances,
  DAY_PARTS,
  gearOf,
  hoursIn,
  mayCastInto,
  quickReels,
  rollCatch,
  startWeather,
  turnWeather,
  weatherKind,
} from '../../packages/shared/src/index.ts';
import { PLAYERS, reelStats } from './reel.mjs';

// The stand-in player: sees the fish a quarter of a second late.
const PLAYER = PLAYERS.find((player) => player.name === 'steady');
// Seconds of a catch that are neither the wait nor the fight: the cast, the bite and the reveal.
export const OTHER_SECONDS = 5;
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
function variantWorth({ area, time, weather, season }, clean, gear = PLAIN_GEAR) {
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
  const pairs = (chance, price) => [
    { chance, price },
    { chance: 1 - chance, price: 1 },
  ];
  let worth = 0;
  for (const s of pairs(shinyRate(shinyChance, shiny.guarantee), shiny.price)) {
    for (const b of pairs(rules.variants.blessed * boost * gear.blessed, blessed.price)) {
      for (const c of [...chances, { chance: none, price: 1 }]) {
        const price = Math.min(rules.mostSaleMultiplier, s.price * b.price * c.price);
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
const gearIn = (rod, loadout, at) =>
  gearOf({ rod, enchants: [], ...loadout }, { ...at, streak: STREAK });

/** A quick-reeled fish: no fight, always landed, always clean. */
const AT_ONCE = { landed: 1, clean: 1, seconds: 0 };

const newTally = () => ({ xp: 0, coins: 0, landed: 0, clean: 0, busy: 0 });

/** What the gold stuck to fish out of lava comes to for each one landed. No rod, bait or variant changes it. */
const { slag } = CONTENT.rules;
const GOLD = slag.chance * ((slag.coins.least + slag.coins.most) / 2);

function count(tally, weight, result, fight, price, worth, more, gold) {
  tally.busy += weight * (result.waitMs / 1000 + fight.seconds);
  tally.landed += weight * fight.landed;
  tally.clean += weight * fight.clean;
  tally.xp +=
    weight * more * (fight.landed * result.xp + fight.clean * (result.cleanXp - result.xp));
  const variants = fight.clean * worth.clean + (fight.landed - fight.clean) * worth.plain;
  tally.coins += weight * more * result.value * price * variants;
  tally.coins += weight * fight.landed * gold;
}

export function rowOf(rod, tally, hours) {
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
 * What casts in Windfall Orchard land among, for a player who goes from tree to tree: what
 * the trees there bear, and now and then a cast that comes too late.
 */
const FRUIT = [...ORCHARD.trees.map(({ bears }) => bears), undefined];
const GRAFTED_FRUIT = ['apple', 'pear', 'plum', 'apple', 'pear', 'plum', 'golden'];
function amongFruit(cast) {
  const bears = FRUIT[cast % FRUIT.length];
  const fruit = bears === 'grafted' ? GRAFTED_FRUIT[cast % GRAFTED_FRUIT.length] : bears;
  if (!fruit) return {};
  return { fruit, ...(fruit === 'golden' && { temporaryLuck: ORCHARD.goldenLuck }) };
}

/**
 * Plays `casts` casts in every water and part of the day of an area with one
 * rod, bait, charms and enchants (in the loadout): for a player who has mastered nothing, and for one
 * with quick-reel and the better price on every species that can have them.
 * A rod that lava burns is played only in the waters that are water.
 */
export function play(
  area,
  rod,
  casts,
  loadout = NOTHING,
  wait = 1,
  habitats = area.habitats,
  bouts = 300,
) {
  const local = FISH.filter((species) => species.area === area.id);
  const rarityOf = new Map(local.map((species) => [species.id, species.rarity]));
  // The same fight for every hour: no charm that wakes at night changes one. A
  // weather that calms the fish or stirs them up does.
  const fights = new Map();
  const fightOf = (fishId, sky) => {
    const key = `${fishId} ${sky.effects.calm ?? 0}`;
    if (!fights.has(key)) {
      const gear = gearIn(rod, loadout, { area: area.id, time: 'day', sky });
      const held = { ...rod, stats: gear.stats, help: gear };
      fights.set(key, reelStats(fishId, held, PLAYER.reactionSteps, bouts));
    }
    return fights.get(key);
  };
  const worths = new Map();
  const worthOf = (now, gear) => {
    const key = `${now.time} ${now.weather} ${now.season}`;
    if (!worths.has(key)) {
      worths.set(key, {
        plain: variantWorth({ area: area.id, ...now }, false, gear),
        clean: variantWorth({ area: area.id, ...now }, true, gear),
      });
    }
    return worths.get(key);
  };
  const fresh = newTally();
  const mastered = newTally();
  let hours = 0;
  let seed = 0;
  for (const habitat of habitats) {
    if (!mayCastInto(rod, habitat.liquid ?? 'water')) continue;
    const gold = habitat.liquid === 'lava' ? GOLD : 0;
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
        const gear = gearIn(rod, loadout, { area: area.id, time: part.id, sky });
        const conditions = {
          area: area.id,
          habitat: habitat.id,
          ...now,
          rod: gear.stats,
          gear,
          bait: loadout.bait?.id,
          wait,
          ...(habitat.id === 'windfall-stream' && amongFruit(i)),
        };
        const result = rollCatch(CONTENT, conditions, seed++);
        // Nothing in this water that the rod can hook: no catch at all.
        if (!result) continue;
        hours += weight;
        // A second fish is worth what the first is, and takes no time of its own.
        const more = 1 + gear.second;
        const fight = fightOf(result.fishId, sky);
        const worth = worthOf(now, gear);
        count(fresh, weight, result, fight, 1, worth, more, gold);
        const quick = quickReels(rarityOf.get(result.fishId), BOOK.mastery[4], BOOK);
        const known = quick ? AT_ONCE : fight;
        count(mastered, weight, result, known, BOOK.sale.multiplier, worth, more, gold);
      }
    }
  }
  return { fresh, mastered, hours };
}
