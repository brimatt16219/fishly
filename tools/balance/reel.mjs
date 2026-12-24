// How the reel plays for each fish and rod. Run: pnpm reel, or `pnpm reel moonrake-rod` for some rods
//
// The reel has to be judged by hand, but hands are slow. This plays every
// fish many times with stand-in players and prints how often each lands it,
// how often cleanly, and how long it takes. The stand-ins steer toward the
// fish and differ only in how late they see it. They do not tire, panic or
// learn a fish, so read the numbers as a guide to which fish are harder than
// which, not as what a person will score.

import { FISH, RODS } from '../../packages/content/src/index.ts';
import { gearOf } from '../../packages/shared/src/gear.ts';
import { canHook } from '../../packages/shared/src/weight.ts';
import { averagesOf, heldAs, kindOf, playAtLeast } from './fights.mjs';

/** Stand-in players, by how many sixtieths of a second late they see the fish. */
export const PLAYERS = [
  { name: 'sharp', reactionSteps: 9 },
  { name: 'steady', reactionSteps: 15 },
  { name: 'slow', reactionSteps: 24 },
];
/** And two who never steer. They should land next to nothing. */
const HANDS = ['idle', 'held'];
const FIGHTS = 300;

/** A rod with what it gives of itself at the reel, on a day with nothing about it. */
function heldBare(rod) {
  const sky = { id: 'none', effects: {} };
  // One heart saved, for a rod that saves them; and one that is kind after losses has seen none.
  const kept = { hearts: 1, falls: 0, meals: 0, turns: 0 };
  const gear = gearOf({ rod, enchants: [], charms: [], kept }, { time: 'day', sky, streak: 0 });
  return heldAs(gear.stats, gear);
}

/** The averages of `fights` fights for each fish with one rod: how often landed, how often cleanly, and seconds. */
export async function reelStats(fishIds, rod, hands, fights = FIGHTS) {
  const held = heldBare(rod);
  const kinds = fishIds.map((fishId) => kindOf(fishId, held, hands));
  await playAtLeast(kinds, fights);
  return kinds.map(averagesOf);
}

const percent = (share) => `${Math.round(share * 100)}%`;

if (import.meta.main) {
  const only = process.argv.slice(2);
  const rods = RODS.filter(({ id, path }) => (only.length ? only.includes(id) : path === 'main'));
  if (rods.length < only.length) throw new Error('Name rods by their ids, such as moonrake-rod.');
  const fishFor = (rod) => FISH.filter((fish) => canHook(fish, rod.stats.strength));
  const each = [...PLAYERS.map(({ reactionSteps }) => reactionSteps), ...HANDS];
  const kindFor = (fish, held, hands) => kindOf(fish.id, held, hands);
  await playAtLeast(
    rods.flatMap((rod) => {
      const held = heldBare(rod);
      return fishFor(rod).flatMap((fish) => each.map((hands) => kindFor(fish, held, hands)));
    }),
    FIGHTS,
  );
  for (const rod of rods) {
    const held = heldBare(rod);
    const rows = fishFor(rod).map((fish) => {
      const row = { fish: fish.name, rarity: fish.rarity };
      for (const player of PLAYERS) {
        const stats = averagesOf(kindFor(fish, held, player.reactionSteps));
        row[player.name] =
          `${percent(stats.landed)} / ${percent(stats.clean)} / ${stats.seconds.toFixed(1)} s`;
      }
      for (const hands of HANDS) {
        row[hands] = percent(averagesOf(kindFor(fish, held, hands)).landed);
      }
      return row;
    });
    console.log(`\n${rod.name}`);
    console.table(rows);
  }
  console.log(
    `\nEach player column is: landed / landed cleanly / seconds. sharp, steady and slow see the fish 0.15, 0.25 and 0.4 seconds late.\nidle never presses and held never lets go: how often each lands the fish anyway.\nA share is out by less than ${Math.ceil(100 / Math.sqrt(FIGHTS))} in a hundred, 19 times of 20.`,
  );
}
