// What a guild's bounty fish is worth to somebody who fishes for it.
//
// `pnpm bounty` prints, for each bounty fish, the points that an hour in its
// best water brings with three rods: the points in the game data are set so
// that each comes to 65 to 75 with the Lamplighter. `pnpm bounty <fish id> ...`
// prints fish that are not among them as well, at one point each, for
// choosing a new one: divide 70 by its number.

import { AREAS, FISH, GUILDS, RODS } from '../../packages/content/src/index.ts';
import { CONTENT, SEASONS } from '../../packages/content/src/secret.ts';
import {
  catchTable,
  DAY_PARTS,
  hoursIn,
  loadoutStats,
  mayCastInto,
  weatherKind,
} from '../../packages/shared/src/index.ts';
import { HALF_OF, NOTHING, playAll, SKIES } from './play.mjs';
import { PLAYERS, reelStats } from './reel.mjs';

const steady = PLAYERS.find(({ name }) => name === 'steady');

/** How likely a cast into one water is to hook a fish, over every hour, weather and season. */
function chanceOf(fish, water, rod, seasons = SEASONS) {
  let sum = 0;
  for (const { id: time } of DAY_PARTS) {
    const skies = SKIES[HALF_OF[time]];
    for (const weather of new Set(skies)) {
      const share = skies.filter((one) => one === weather).length / skies.length;
      const stats = loadoutStats(rod.stats, NOTHING, time, weatherKind(CONTENT.weather, weather));
      for (const season of seasons) {
        const now = { area: fish.area, habitat: water.id, time, weather, season, rod: stats };
        const hooked = catchTable(CONTENT, now).find((one) => one.fish.id === fish.id);
        sum += ((hoursIn(time) / 24) * share * (hooked?.chance ?? 0)) / seasons.length;
      }
    }
  }
  return sum;
}

/** Casts in an hour in one water. Many fish need the same few, so each is played once. */
const played = new Map();
async function castsAnHour(area, water, rod) {
  const key = `${area.id} ${water.id} ${rod.id}`;
  if (!played.has(key)) {
    const [{ fresh }] = await playAll([{ area, rod, habitats: [water] }]);
    played.set(key, fresh.castsPerHour);
  }
  return played.get(key);
}

const more = process.argv.slice(2).map((id) => ({ id, points: 1 }));
const rows = [];
for (const { id, points } of [...GUILDS.bounty.fish, ...more]) {
  const fish = FISH.find((one) => one.id === id);
  if (!fish) throw new Error(`There is no fish ${id}`);
  const area = AREAS.find((one) => one.id === fish.area);
  const row = { fish: fish.name, rarity: fish.rarity, area: area.name, points };
  for (const rodId of ['quayside-rod', 'lamplighter-rod', 'reefheart-rod']) {
    const rod = RODS.find((one) => one.id === rodId);
    const [{ landed }] = await reelStats([id], rod, steady.reactionSteps);
    const waters = [];
    for (const water of area.habitats) {
      if (!mayCastInto(rod, water.liquid ?? 'water')) continue;
      const chance = chanceOf(fish, water, rod);
      if (chance === 0) continue;
      waters.push({ water, chance, n: chance * (await castsAnHour(area, water, rod)) * landed });
    }
    waters.sort((a, b) => b.n - a.n);
    const [best] = waters;
    if (!best) continue;
    row[rod.name] = Math.round(best.n * points);
    if (rodId !== 'lamplighter-rod') continue;
    const each = SEASONS.map((season) => chanceOf(fish, best.water, rod, [season]) / best.chance);
    row['caught in the hour'] = best.n.toFixed(1);
    row['worst season'] = `${Math.round(100 * Math.min(...each))}%`;
  }
  rows.push(row);
}
console.table(rows);
