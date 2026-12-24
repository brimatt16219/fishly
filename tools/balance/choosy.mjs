// Whether letting plain fish go pays. Run: pnpm choosy
//
// From Rare up the bite says how rare the fish is, so a player or a script can leave every
// other bite alone and cast again. This plays each main rod where it is bought, once with every
// fish hooked and then with the plain ones let go, and prints what an hour brings beside it.
// The room makes the next bite come later after a fish let go (`bite.wary` in
// `packages/content/src/secret/rules.ts`): it is right when no column is above 100%.

import { AREAS, RODS } from '../../packages/content/src/index.ts';
import { CONTENT } from '../../packages/content/src/secret.ts';
import { leastSure, playAll } from './play.mjs';

const { wary } = CONTENT.rules.bite;
/** Which bites are left alone, and what that costs. */
const WAYS = {
  'plain, free': { kinds: ['common', 'uncommon'], seconds: 0 },
  'Common, free': { kinds: ['common'], seconds: 0 },
  'plain, as it is': { kinds: ['common', 'uncommon'], seconds: wary },
  'Common, as it is': { kinds: ['common'], seconds: wary },
};

const jobs = RODS.filter(({ path }) => path === 'main').flatMap((rod) => {
  const area = AREAS.find(({ id }) => id === (rod.soldIn ?? 'lanternquay'));
  return [undefined, ...Object.values(WAYS)].map((letGo) => ({ area, rod, letGo }));
});
const played = await playAll(jobs, 0.01);

const each = 1 + Object.keys(WAYS).length;
for (const who of ['fresh', 'mastered']) {
  const rows = [];
  for (let i = 0; i < jobs.length; i += each) {
    const all = played[i][who];
    const row = { rod: jobs[i].rod.name, coins: Math.round(all.coinsPerHour) };
    Object.keys(WAYS).forEach((name, k) => {
      const some = played[i + 1 + k][who];
      const share = (what) => `${Math.round((100 * some[what]) / all[what])}%`;
      row[name] = `${share('coinsPerHour')} / ${share('xpPerHour')}`;
    });
    rows.push(row);
  }
  console.log(who === 'fresh' ? '\nNothing mastered' : '\nEverything mastered');
  console.table(rows);
}
console.log(
  `\nEach column is coins / XP an hour beside hooking everything. "As it is" is with ${wary} seconds more until the next bite.\nEvery number is sure to within ${leastSure(played)}.`,
);
