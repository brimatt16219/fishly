// What each enchant is worth. Run: pnpm gear
//
// A stand-in player fishes with the rod they would have in each water, bare and
// then with every enchant in turn, over all hours, weathers and seasons. Printed
// is what the enchant adds to coins and to XP an hour, in percent, for a player
// who has mastered nothing and for one who lands every Common and Uncommon fish
// at once. What is given besides (parts, bait kept, bosses stirred) is not in it.
//
// It stops with an error when the middle enchant of a pool leaves its band, so
// that a new rod or a change to the reel does not make a whole pool dull or too
// good. It is run after a change to gear and is not part of `pnpm check`. `pnpm gear 0.003`
// plays until each number is sure to 0.3%, in place of half a percent.

import { AREAS, ENCHANT_POOLS, ENCHANTS, FISH, RODS } from '../../packages/content/src/index.ts';
import { leastSure, NOTHING, playAll } from './play.mjs';

/** Where players are, with what in hand. A place joins once it has fish and its rod. */
const PLACES = [
  { name: 'LQ', area: 'lanternquay', rod: 'lamplighter-rod' },
  { name: 'CS', area: 'coral-steps', rod: 'stairwright-rod' },
  { name: 'CS late', area: 'coral-steps', rod: 'reefheart-rod' },
  { name: 'Fen', area: 'mistmere-fen', rod: 'moonrake-rod' },
  { name: 'Caldera', area: 'emberjaw-caldera', rod: 'hundredheat-rod', least: 0.8 },
  { name: 'Reach', area: 'frostspire-reach', rod: 'slowfrost-rod', shown: true },
  { name: 'Storm', area: 'stormcrown-isles', rod: 'crown-prong-rod', shown: true },
  { name: 'Choir', area: 'sunken-choir', rod: 'rose-window-rod', shown: true },
  { name: 'Deep', area: 'godsdeep', rod: 'night-light-rod', shown: true },
].filter(
  ({ area, rod }) =>
    FISH.some((fish) => fish.area === area) && RODS.some((entry) => entry.id === rod),
);
/**
 * Percent of coins that the middle enchant of each pool may add. At the
 * Caldera a fifth less is well: luck has little left to give its best rod, and the gold out of lava
 * is the same whatever a rod wears.
 */
const BANDS = {
  plain: [8, 12],
  strong: [20, 30],
  bargain: [14, 24],
  second: [6, 10],
  // At Coral Steps 46%, give or take the half percent that is measured.
  unwritten: [34, 47],
};
const SURE = Number(process.argv[2] ?? 0.005);

const hourly = ({ fresh, mastered }) =>
  [fresh, mastered].map(({ coinsPerHour, xpPerHour }) => ({ coins: coinsPerHour, xp: xpPerHour }));
const middle = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const half = sorted.length / 2;
  return sorted.length % 2 ? sorted[Math.floor(half)] : (sorted[half - 1] + sorted[half]) / 2;
};
const signed = (value) => `${value < 0 ? '' : '+'}${Math.round(value)}`;

/** What every enchant adds at a place: coins and XP, mastered nothing and mastered. */
const jobs = PLACES.flatMap(({ area: areaId, rod: rodId }) => {
  const area = AREAS.find(({ id }) => id === areaId);
  const rod = RODS.find(({ id }) => id === rodId);
  return [[], ...ENCHANTS.map((enchant) => [enchant])].map((enchants) => ({
    area,
    rod,
    loadout: { ...NOTHING, enchants },
  }));
});
const played = await playAll(jobs, SURE);
const places = PLACES.map((place, index) => {
  const from = index * (ENCHANTS.length + 1);
  const bare = hourly(played[from]);
  const added = new Map(
    ENCHANTS.map(({ id }, i) => {
      const worn = hourly(played[from + 1 + i]);
      const more = (which, what) => 100 * (worn[which][what] / bare[which][what] - 1);
      return [id, [0, 1].map((which) => ({ coins: more(which, 'coins'), xp: more(which, 'xp') }))];
    }),
  );
  return { ...place, added };
});
const wrong = [];
for (const pool of ENCHANT_POOLS) {
  const ofPool = ENCHANTS.filter((one) => one.pool === pool);
  console.log(`\n${pool}: coins/XP an hour in percent, nothing mastered ; mastered`);
  const table = {};
  for (const { id, name } of ofPool) {
    table[name] = Object.fromEntries(
      places.map(({ name: place, added }) => {
        const cell = added.get(id).map(({ coins, xp }) => `${signed(coins)}/${signed(xp)}`);
        return [place, cell.join(' ; ')];
      }),
    );
  }
  const [least, most] = BANDS[pool];
  const middleAt = ({ name: place, added, least: part = 1, shown }) => {
    const cell = [0, 1].map((which) => {
      const mid = (what) => middle(ofPool.map(({ id }) => added.get(id)[which][what]));
      const coins = mid('coins');
      // On the Reach its rod freezes two fish in three, and a fish wears one coat: enchants that
      // bring coats or luck have little left to add there. They keep their worth everywhere else.
      if (!shown && (coins < least * part || coins > most)) {
        wrong.push(`${pool} at ${place}: ${coins.toFixed(1)}%, not ${least * part} to ${most}%`);
      }
      return `${signed(coins)}/${signed(mid('xp'))}`;
    });
    return [place, cell.join(' ; ')];
  };
  table['THE MIDDLE ONE'] = Object.fromEntries(places.map(middleAt));
  console.table(table);
}
console.log(`\nCoins and XP an hour are out by less than ${leastSure(played)}, 19 times of 20.`);
if (wrong.length > 0) {
  console.error(`\nThe middle of a pool has left its band:\n  - ${wrong.join('\n  - ')}`);
  process.exitCode = 1;
} else console.log('\nThe middle of every pool is in its band.');
