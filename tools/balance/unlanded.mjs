// How many players have a card of the Unlanded by a level, and what losing fish on purpose is worth.
// Run: pnpm unlanded
//
// The stand-in player of the other tools (`fights.mjs`) goes up the levels in the waters of each
// area on the ladder, with the rod that `pnpm economy` has in hand there and nothing else. How
// often a fish of a rarity that counts is on the hook is exact, and how often it slips is played.
// A chance p to lose one to a cast makes 1 - (1 - p)^casts of all players come by a card. The
// stand-ins of `pnpm reel` never tire, panic or look away, and land all but everything. A bite that
// nobody struck counts as well, so the last column has the steady one look away from one bite in a
// hundred, and the line below says how few are enough. Left out: the hunts and the bosses, which
// bring the card too when they go without one.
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
  rollWait,
  saleValue,
  weatherKind,
} from '../../packages/shared/src/index.ts';
import { averagesOf, heldAs, kindOf, playAtLeast } from './fights.mjs';
import { NOTHING, OTHER_SECONDS, playAll } from './play.mjs';
import { rodsAt, TARGETS, xpToNext } from './targets.mjs';

const { fish: FISH, rarities, rules, unlanded: UNLANDED } = CONTENT;
/** The stand-ins of `reel.mjs`: they see the fish 0.25 and 0.4 seconds late. */
const STEADY = 15;
const SLOW = 24;
/** The share of bites that somebody does not strike, who looked away. */
const LOOKS_AWAY = 0.01;
/** Nine in ten are to have a card by this level. */
const BY_LEVEL = 100;
/** Seconds of a cast in the pool that are not the fight: the wait there, with no help from a bait. */
const poolSeconds = (lure) => rollWait(0.5, lure, rules) / 1000 + OTHER_SECONDS;
const CALM = weatherKind(CONTENT.weather, 'clear');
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
  const gear = gearOf(
    { rod, enchants: [], ...NOTHING },
    { area: area.id, time: 'day', sky: CALM, streak: 0 },
  );
  const held = heldAs(gear.stats, gear);
  const here = counts.filter(({ id }) => played.chances.has(id));
  const kinds = new Map(here.map(({ id }) => [id, kindOf(id, held, STEADY)]));
  const slow = new Map(here.map(({ id }) => [id, kindOf(id, held, SLOW)]));
  await playAtLeast([...kinds.values(), ...slow.values()], 400);

  let hooked = 0;
  let slips = 0;
  let slipsSlow = 0;
  // Per cast: what comes back out of the pool, and what that takes.
  const back = { coins: 0, xp: 0, seconds: 0 };
  const gone = { coins: 0, xp: 0, seconds: 0, saved: 0 };
  for (const fish of here) {
    const chance = played.chances.get(fish.id);
    const fight = averagesOf(kinds.get(fish.id));
    const lost = chance * (1 - fight.landed);
    hooked += chance;
    slips += lost;
    slipsSlow += chance * (1 - averagesOf(slow.get(fish.id)).landed);
    // In the pool it slips again as often, and is there again after that: each costs another cast.
    const casts = 1 / Math.max(fight.landed, 0.05);
    const again = {
      coins: saleValue(fish.pricePerKg, averageGrams(fish, rules), rules),
      xp: catchXp(area.baseXp, xpOf.get(fish.rarity), fight.clean > 0.5, rules),
      seconds: casts * (poolSeconds(gear.stats.lure) + fight.seconds),
    };
    for (const key of ['coins', 'xp', 'seconds']) {
      back[key] += lost * again[key];
      gone[key] += chance * again[key];
    }
    // What the honest way had for them, which is not had now.
    gone.saved += chance * fight.seconds;
    gone.coins -= chance * fight.landed * again.coins;
    gone.xp -= chance * fight.landed * again.xp;
  }
  const { coinsPerCast, xpPerCast, seconds, coinsPerHour, xpPerHour } = played.fresh;
  const hour = (more, saved = 0) => {
    const takes = (seconds - saved + more.seconds) / 3600;
    return { coins: (coinsPerCast + more.coins) / takes, xp: (xpPerCast + more.xp) / takes };
  };
  return {
    ...{ hooked, slips, slipsSlow, coinsPerHour, xpPerHour },
    told: hour(back),
    onPurpose: hour(gone, gone.saved),
  };
}

const percent = (share) => `${(100 * share).toFixed(1)}%`;
const wins = (now, then) => `${now >= then ? '+' : ''}${(100 * (now / then - 1)).toFixed(1)}%`;

const cards = [];
const ways = [];
let without = 1;
let withoutSlow = 1;
let withoutAway = 1;
/** Bites of the fish that count, for one player up to that level. */
let bites = 0;
let worst = Number.NEGATIVE_INFINITY;
for (const stretch of stretches) {
  const found = await measure(stretch);
  if (!found) continue;
  const { area, rod, from, to } = stretch;
  for (let level = from; level < to; level++) {
    const casts = xpToNext(level) / TARGETS[area.id].xpPerCatch;
    without *= (1 - found.slips) ** casts;
    withoutSlow *= (1 - found.slipsSlow) ** casts;
    withoutAway *= (1 - found.slips - found.hooked * LOOKS_AWAY) ** casts;
    if (level < BY_LEVEL) bites += casts * found.hooked;
  }
  cards.push({
    levels: `${from}-${to}`,
    area: area.name,
    rod: rod.name,
    hooked: percent(found.hooked),
    slips: `${percent(found.slips)} / ${percent(found.slipsSlow)}`,
    steady: percent(1 - without),
    slow: percent(1 - withoutSlow),
    looksAway: percent(1 - withoutAway),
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
console.log(
  `\nA card of the Unlanded: a fish of rarity ${UNLANDED.least} or above that slipped the hook.`,
);
console.table(cards);
console.log(
  `Of ${Math.round(bites)} such bites by level ${BY_LEVEL}, one missed in ${Math.round(bites / Math.log(10))} gives nine players in ten a card.`,
);
console.log(
  '\nAn hour of fishing with nothing but the rod, and what the pool of one’s own adds to it.',
);
console.table(ways);
console.log(
  `Losing on purpose brings at best ${wins(worst, 1)} of an honest hour, coins or XP, whichever is more.`,
);
const share = 1 - (1 - LOOKS_AWAY) ** bites;
if (worst > 1 || share < 0.9) process.exitCode = 1;
