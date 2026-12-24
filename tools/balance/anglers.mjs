// What fishing for somebody who would like one of three fish is worth, beside plain fishing.
// Run: pnpm anglers
//
// A stand-in player fishes the waters of an area as `pnpm places` has them, until the first of
// three fish is on the line that somebody asked for, takes it there and hears of three others.
// Only a fish landed since they asked counts, so nothing can be saved up. The way there and
// back is counted. `all in all` is what an hour of that brings against an hour of plain
// fishing in the same water: going straight there with every single one costs a little, and
// keeping on until one passes by anyway pays. No number may pass 1.3. What is left
// out: that a person goes where the wanted fish bite, and that many a time they come by anyway.

import { AREAS } from '../../packages/content/src/index.ts';
import { CONTENT } from '../../packages/content/src/secret.ts';
import {
  averageGrams,
  canHook,
  catchXp,
  requestRarities,
  saleValue,
} from '../../packages/shared/src/index.ts';
import { PLACES, watersOf } from './places.mjs';
import { playAll } from './play.mjs';
import { rodsAt } from './targets.mjs';

const { fish: FISH, requests, rules, rarities, secrets } = CONTENT;
/** Minutes to walk to them, talk, and walk back. */
const WAY = 1.25;
const stall = (fish) => saleValue(fish.pricePerKg, averageGrams(fish, rules), rules);
const pays = (fish) =>
  Math.max(requests.least[fish.rarity] ?? 0, Math.round(stall(fish) * requests.pays));

const rows = [];
for (const { person, area: areaId } of requests.people) {
  const place = PLACES.find(({ area, levels }) => area === areaId && levels);
  if (!place) continue;
  const { area, habitats } = watersOf(place);
  const [from, to] = place.levels;
  const jobs = requests.rungs.map((_, i) => {
    const level = Math.round(from + ((to - from) * (i + 1)) / 4);
    return { area, habitats, rods: rodsAt(level) };
  });
  for (const [i, { rods }] of jobs.entries()) {
    const done = requests.rungs[i].from;
    const played = await playAll(
      rods.map((rod) => ({ area, rod, habitats })),
      0.02,
    );
    const best = played
      .filter(Boolean)
      .sort((a, b) => b.fresh.coinsPerHour - a.fresh.coinsPerHour)[0];
    if (!best) continue;
    const strength = Math.max(...rods.map(({ stats }) => stats.strength));
    const wanted = requestRarities(requests, done);
    const fits = FISH.filter(
      (fish) =>
        fish.area === areaId &&
        wanted.includes(fish.rarity) &&
        canHook(fish, strength / 2) &&
        !secrets[fish.id].only &&
        !secrets[fish.id].prefers.season,
    );
    const { castsPerHour, landed, coinsPerHour, xpPerHour } = best.fresh;
    const baseXp = AREAS.find(({ id }) => id === areaId).baseXp;
    let [coins, xp, minutes, count] = [0, 0, 0, 0];
    for (let a = 0; a < fits.length; a++)
      for (let b = a + 1; b < fits.length; b++)
        for (let c = b + 1; c < fits.length; c++) {
          const three = [fits[a], fits[b], fits[c]].map((fish) => ({
            fish,
            anHour: castsPerHour * landed * (best.chances.get(fish.id) ?? 0),
          }));
          const all = three.reduce((sum, { anHour }) => sum + anHour, 0);
          if (all === 0) continue;
          const mean = (of) =>
            three.reduce((sum, { fish, anHour }) => sum + (of(fish) * anHour) / all, 0);
          const hours = 1 / all;
          const whole = hours + WAY / 60;
          coins +=
            (coinsPerHour * hours + mean((fish) => pays(fish) - stall(fish))) /
            whole /
            coinsPerHour;
          xp +=
            (xpPerHour * hours +
              mean(
                (fish) =>
                  catchXp(baseXp, rarities.find(({ id }) => id === fish.rarity).xp, false, rules) *
                  requests.pays,
              )) /
            whole /
            xpPerHour;
          minutes += whole * 60;
          count++;
        }
    rows.push({
      person,
      from: done,
      fish: fits.length,
      'minutes for one': (minutes / count).toFixed(1),
      'all in all': `${(coins / count).toFixed(2)} / ${(xp / count).toFixed(2)}`,
    });
  }
}
console.table(rows);
