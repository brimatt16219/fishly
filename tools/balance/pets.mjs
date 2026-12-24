// What each animal that goes along is worth. Run: pnpm pets
//
// A stand-in player fishes with the rod they would have in each water, alone and then
// with every animal in turn at its last level, over all hours, weathers and seasons.
// Printed is what it adds to coins and to XP an hour, in percent, for a player who has
// mastered nothing and for one who lands every Common and Uncommon fish at once. Parts,
// bait that is kept and a stronger start are not in it, nor is any luck: none gives any.
//
// It stops with an error when one adds more than `MOST` percent anywhere, for the animal
// one likes best must never cost much. `pnpm pets 0.003` plays until it is surer.

import { AREAS, PETS, RODS } from '../../packages/content/src/index.ts';
import { petGives } from '../../packages/shared/src/index.ts';
import { leastSure, NOTHING, playAll } from './play.mjs';

const PLACES = [
  { name: 'LQ', area: 'lanternquay', rod: 'lamplighter-rod' },
  { name: 'CS', area: 'coral-steps', rod: 'stairwright-rod' },
  { name: 'Fen', area: 'mistmere-fen', rod: 'moonrake-rod' },
  { name: 'Caldera', area: 'emberjaw-caldera', rod: 'hundredheat-rod' },
  { name: 'Reach', area: 'frostspire-reach', rod: 'slowfrost-rod' },
];
/** Percent of coins or XP an hour that an animal may add at its best. */
const MOST = 6;

const jobs = PLACES.flatMap(({ area: areaId, rod: rodId }) => {
  const area = AREAS.find(({ id }) => id === areaId);
  const rod = RODS.find(({ id }) => id === rodId);
  const pets = PETS.kinds.map((kind) => petGives(PETS, kind, PETS.levels.length));
  return [undefined, ...pets].map((pet) => ({ area, rod, loadout: { ...NOTHING, pet } }));
});
const played = await playAll(jobs, Number(process.argv[2] ?? 0.005));
const signed = (value) => `${value < 0 ? '' : '+'}${value.toFixed(1)}`;
const wrong = [];
const table = {};
PETS.kinds.forEach(({ name }, i) => {
  table[name] = Object.fromEntries(
    PLACES.map((place, k) => {
      const from = k * (PETS.kinds.length + 1);
      const cell = ['fresh', 'mastered'].map((which) =>
        ['coinsPerHour', 'xpPerHour'].map((what) => {
          const more = 100 * (played[from + 1 + i][which][what] / played[from][which][what] - 1);
          if (more > MOST) wrong.push(`${name} at ${place.name}, ${what}: ${signed(more)}%`);
          return signed(more);
        }),
      );
      return [place.name, cell.map((two) => two.join('/')).join(' ; ')];
    }),
  );
});
console.log('Coins/XP an hour in percent at the last level, nothing mastered ; mastered');
console.table(table);
console.log(`Every number is out by less than ${leastSure(played)}, 19 times of 20.`);
if (wrong.length > 0) {
  console.error(`\nMore than ${MOST}%:\n  - ${wrong.join('\n  - ')}`);
  process.exitCode = 1;
} else console.log(`\nNone adds more than ${MOST}%.`);
