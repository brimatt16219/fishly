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
// good. It takes a few minutes, so it is run after a change to gear and is not
// part of `pnpm check`.

import { AREAS, ENCHANT_POOLS, ENCHANTS, FISH, RODS } from '../../packages/content/src/index.ts';
import { NOTHING, OTHER_SECONDS, play } from './play.mjs';

/** Where players are, with what in hand. A place joins once it has fish and its rod. */
const PLACES = [
  { name: 'LQ', area: 'lanternquay', rod: 'lamplighter-rod' },
  { name: 'CS', area: 'coral-steps', rod: 'stairwright-rod' },
  { name: 'CS late', area: 'coral-steps', rod: 'reefheart-rod' },
  { name: 'Fen', area: 'mistmere-fen', rod: 'moonrake-rod' },
].filter(
  ({ area, rod }) =>
    FISH.some((fish) => fish.area === area) && RODS.some((entry) => entry.id === rod),
);
/** Percent of coins that the middle enchant of each pool may add. */
const BANDS = { plain: [8, 12], strong: [20, 30], bargain: [14, 24], second: [6, 10] };
const CASTS = Number(process.argv[2] ?? 1500);
const BOUTS = 150;

const hourly = ({ fresh, mastered, hours }) =>
  [fresh, mastered].map(({ busy, coins, xp }) => {
    const casts = 3600 / (busy / hours + OTHER_SECONDS);
    return { coins: (coins / hours) * casts, xp: (xp / hours) * casts };
  });
const middle = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const half = sorted.length / 2;
  return sorted.length % 2 ? sorted[Math.floor(half)] : (sorted[half - 1] + sorted[half]) / 2;
};
const signed = (value) => `${value < 0 ? '' : '+'}${Math.round(value)}`;

/** What every enchant adds at a place: coins and XP, mastered nothing and mastered. */
function addedAt({ area: areaId, rod: rodId }) {
  const area = AREAS.find(({ id }) => id === areaId);
  const rod = RODS.find(({ id }) => id === rodId);
  const at = (enchants) =>
    hourly(play(area, rod, CASTS, { ...NOTHING, enchants }, 1, area.habitats, BOUTS));
  const bare = at([]);
  return new Map(
    ENCHANTS.map((enchant) => {
      const worn = at([enchant]);
      const added = (which, what) => 100 * (worn[which][what] / bare[which][what] - 1);
      const both = [0, 1].map((which) => ({
        coins: added(which, 'coins'),
        xp: added(which, 'xp'),
      }));
      return [enchant.id, both];
    }),
  );
}

const places = PLACES.map((place) => ({ ...place, added: addedAt(place) }));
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
  const middleAt = ({ name: place, added }) => {
    const cell = [0, 1].map((which) => {
      const mid = (what) => middle(ofPool.map(({ id }) => added.get(id)[which][what]));
      const coins = mid('coins');
      if (coins < least || coins > most) {
        wrong.push(`${pool} at ${place}: ${coins.toFixed(1)}%, not ${least} to ${most}%`);
      }
      return `${signed(coins)}/${signed(mid('xp'))}`;
    });
    return [place, cell.join(' ; ')];
  };
  table['THE MIDDLE ONE'] = Object.fromEntries(places.map(middleAt));
  console.table(table);
}
if (wrong.length > 0) {
  console.error(`\nThe middle of a pool has left its band:\n  - ${wrong.join('\n  - ')}`);
  process.exitCode = 1;
} else console.log('\nThe middle of every pool is in its band.');
