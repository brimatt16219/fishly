// How the reel plays for each fish and rod. Run: node tools/balance/reel.mjs
//
// The reel has to be judged by hand, but hands are slow. This plays every
// fish many times with stand-in players and prints how often each lands it,
// how often cleanly, and how long it takes. The stand-ins steer toward the
// fish and differ only in how late they see it. They do not tire, panic or
// learn a fish, so read the numbers as a guide to which fish are harder than
// which, not as what a person will score.

import { FISH, RODS } from '../../packages/content/src/index.ts';
import { CONTENT } from '../../packages/content/src/secret.ts';
import { startFight } from '../../packages/shared/src/fight.ts';
import { playReel, playWithoutSteering } from '../../packages/shared/src/reelBot.ts';
import { canHook } from '../../packages/shared/src/weight.ts';

/** Stand-in players, by how many sixtieths of a second late they see the fish. */
export const PLAYERS = [
  { name: 'sharp', reactionSteps: 9 },
  { name: 'steady', reactionSteps: 15 },
  { name: 'slow', reactionSteps: 24 },
];

/** Plays one fish with one rod `fights` times and gives the averages. `rod.help` is what its gear does at the reel (`gearOf`). */
export function reelStats(fishId, rod, reactionSteps, fights = 300) {
  let landed = 0;
  let clean = 0;
  let seconds = 0;
  for (let seed = 0; seed < fights; seed++) {
    const { setup, path } = startFight(CONTENT, fishId, rod.stats, seed, rod.help);
    const result = playReel(setup, path, reactionSteps);
    seconds += result.seconds;
    if (result.outcome === 'landed') landed++;
    if (result.clean) clean++;
  }
  return { landed: landed / fights, clean: clean / fights, seconds: seconds / fights };
}

/** How often a fish is landed by a player who never steers. It should be close to never. */
export function unsteered(fishId, rod, holding, fights = 300) {
  let landed = 0;
  for (let seed = 0; seed < fights; seed++) {
    const { setup, path } = startFight(CONTENT, fishId, rod.stats, seed, rod.help);
    if (playWithoutSteering(setup, path, holding).outcome === 'landed') landed++;
  }
  return landed / fights;
}

const percent = (share) => `${Math.round(share * 100)}%`;

if (import.meta.main) {
  for (const rod of RODS.filter((entry) => entry.path === 'main')) {
    const rows = FISH.filter((fish) => canHook(fish, rod.stats.strength)).map((fish) => {
      const row = { fish: fish.name, rarity: fish.rarity };
      for (const player of PLAYERS) {
        const stats = reelStats(fish.id, rod, player.reactionSteps);
        row[player.name] =
          `${percent(stats.landed)} / ${percent(stats.clean)} / ${stats.seconds.toFixed(1)} s`;
      }
      row.idle = percent(unsteered(fish.id, rod, false));
      row.held = percent(unsteered(fish.id, rod, true));
      return row;
    });
    console.log(`\n${rod.name}`);
    console.table(rows);
  }
  console.log(
    '\nEach player column is: landed / landed cleanly / seconds. sharp, steady and slow see the fish 0.15, 0.25 and 0.4 seconds late.\nidle never presses and held never lets go: how often each lands the fish anyway.',
  );
}
