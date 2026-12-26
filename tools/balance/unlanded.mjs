// How many players have a card of the Unlanded by a level, and what losing fish on purpose is worth.
// Run: pnpm unlanded
//
// The stand-in player of the other tools (`fights.mjs`) goes up the levels in the waters of each
// area on the ladder, with the rod that `pnpm economy` has in hand there and nothing else. How
// often a fish of a rarity that counts is on the hook is exact, and how often it slips is played.
// A chance p to lose one to a cast makes 1 - (1 - p)^casts of all players come by a card. The
// stand-in never misses a bite and never looks away, so a person has one sooner. Left out as well:
// the hunts and the bosses, which bring the card too when they go without one.
//
// The second table fishes an hour three ways: honestly; honestly, with what slipped told and hooked
// again; and with every fish that counts lost on purpose, told and hooked again. It is kind to
// whoever cheats: a fight given up takes no time at all, and nor does the way to the chair and back.

import { AREAS } from '../../packages/content/src/index.ts';
import { CONTENT } from '../../packages/content/src/secret.ts';
import {
  averageGrams,
  catchXp,
  gearOf,
  isGreatLoss,
  saleValue,
} from '../../packages/shared/src/index.ts';
import { averagesOf, heldAs, kindOf, playAtLeast } from './fights.mjs';
import { NOTHING, OTHER_SECONDS, playAll } from './play.mjs';
import { rodsAt, TARGETS, xpToNext } from './targets.mjs';

const { fish: FISH, rarities, rules, unlanded: UNLANDED } = CONTENT;
/** The stand-in sees the fish a quarter of a second late, as in `play.mjs`; a very good one hardly at all. */
const STEADY = 15;
const SHARP = 6;
/** Seconds of a cast in the pool that are not the fight: the wait there, with no help from a bait. */
const POOL_WAIT = (rules.bite.waitSeconds?.[0] ?? 5) + (rules.bite.waitSeconds?.[1] ?? 20);
const POOL_SECONDS = POOL_WAIT / 2 + OTHER_SECONDS;
const xpOf = new Map(rarities.map(({ id, xp }) => [id, xp]));
const counts = FISH.filter(({ rarity }) => isGreatLoss(UNLANDED, rarity));
const ladder = AREAS.filter(({ levels, id }) => levels && TARGETS[id]);

/** Each stretch of levels with one area and one rod. */
const stretches = [];
for (const area of ladder) {
  let at = area.levels.from;
  while (at < area.levels.to) {
    const [rod] = rodsAt(at);
    let to = at + 1;
    while (to < area.levels.to && rodsAt(to)[0] === rod) to++;
    stretches.push({ area, rod, from: at, to });
    at = to;
  }
}

/** What slips, and what each way of fishing brings, for one stretch. */
async function measure({ area, rod }) {
  const [played] = await playAll([{ area, rod }], 0.02);
  if (!played) return undefined;
  const gear = gearOf(CONTENT, rod, NOTHING, {});
  const held = heldAs(gear.stats ?? rod.stats, gear);
  const here = counts.filter(({ id }) => played.chances.has(id));
  const kinds = new Map(here.map(({ id }) => [id, kindOf(id, held, STEADY)]));
  const sharp = new Map(here.map(({ id }) => [id, kindOf(id, held, SHARP)]));
  await playAtLeast([...kinds.values(), ...sharp.values()], 400);

  let hooked = 0;
  let slips = 0;
  let slipsSharp = 0;
  // Per cast: what comes back out of the pool, and what that takes.
  const back = { coins: 0, xp: 0, seconds: 0 };
  const gone = { coins: 0, xp: 0, seconds: 0, saved: 0 };
  for (const fish of here) {
    const chance = played.chances.get(fish.id);
    const fight = averagesOf(kinds.get(fish.id));
    const lost = chance * (1 - fight.landed);
    hooked += chance;
    slips += lost;
    slipsSharp += chance * (1 - averagesOf(sharp.get(fish.id)).landed);
    // In the pool it slips again as often, and is there again after that: each costs another cast.
    const casts = 1 / Math.max(fight.landed, 0.05);
    const again = {
      coins: saleValue(fish.pricePerKg, averageGrams(fish, rules), rules),
      xp: catchXp(area.baseXp, xpOf.get(fish.rarity), fight.clean > 0.5, rules),
      seconds: casts * (POOL_SECONDS + fight.seconds),
    };
    for (const key of ['coins', 'xp', 'seconds']) {
      back[key] += lost * again[key];
      gone[key] += chance * again[key];
    }
    // What the honest way had for them, which is not had now: at least as much, coats and all.
    gone.saved += chance * fight.seconds;
    gone.coins -= chance * fight.landed * again.coins;
    gone.xp -= chance * fight.landed * catchXp(area.baseXp, xpOf.get(fish.rarity), false, rules);
  }
  const { coinsPerCast, xpPerCast, seconds, coinsPerHour, xpPerHour } = played.fresh;
  const hour = (more, saved = 0) => {
    const takes = (seconds - saved + more.seconds) / 3600;
    return { coins: (coinsPerCast + more.coins) / takes, xp: (xpPerCast + more.xp) / takes };
  };
  return {
    ...{ hooked, slips, slipsSharp, coinsPerHour, xpPerHour },
    told: hour(back),
    onPurpose: hour(gone, gone.saved),
  };
}

const percent = (share) => `${(100 * share).toFixed(1)}%`;
const wins = (now, then) => `${now >= then ? '+' : ''}${(100 * (now / then - 1)).toFixed(1)}%`;

const cards = [];
const ways = [];
let without = 1;
let withoutSharp = 1;
let worst = Number.NEGATIVE_INFINITY;
for (const stretch of stretches) {
  const found = await measure(stretch);
  if (!found) continue;
  const { area, rod, from, to } = stretch;
  for (let level = from; level < to; level++) {
    const casts = xpToNext(level) / TARGETS[area.id].xpPerCatch;
    without *= (1 - found.slips) ** casts;
    withoutSharp *= (1 - found.slipsSharp) ** casts;
  }
  cards.push({
    levels: `${from}-${to}`,
    area: area.name,
    rod: rod.name,
    hooked: percent(found.hooked),
    slips: percent(found.slips),
    haveCard: percent(1 - without),
    sharpOnes: percent(1 - withoutSharp),
  });
  const { told, onPurpose, coinsPerHour, xpPerHour } = found;
  worst = Math.max(worst, onPurpose.coins / coinsPerHour, onPurpose.xp / xpPerHour);
  ways.push({
    levels: `${from}-${to}`,
    coinsPerHour: Math.round(coinsPerHour),
    toldAgain: wins(told.coins, coinsPerHour),
    onPurpose: wins(onPurpose.coins, coinsPerHour),
    xpPerHour: Math.round(xpPerHour),
    xpToldAgain: wins(told.xp, xpPerHour),
    xpOnPurpose: wins(onPurpose.xp, xpPerHour),
  });
}
console.log(`\nA card of the Unlanded: a fish of rarity ${UNLANDED.least} or above that slipped the hook.`);
console.table(cards);
console.log('\nAn hour of fishing with nothing but the rod, and what the pool of one’s own adds to it.');
console.table(ways);
console.log(
  `Losing on purpose brings at best ${wins(worst, 1)} of an honest hour, coins or XP, whichever is more.`,
);
if (worst > 1) process.exitCode = 1;
