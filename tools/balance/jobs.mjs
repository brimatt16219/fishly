// What the boards of jobs in the large towns pay, beside plain fishing. Run: pnpm jobs
//
// Every tag that asks for fish is played with the rods that a player of its town's levels
// has: how many minutes it takes, against what is written on it, and what an hour of such
// jobs brings against an hour of fishing there without one. A job is meant to pay a little
// more than fishing and no more than that, so `all in all` should lie from 1.05 to 1.3.
// Of a parcel the way is counted, and of everything else the minutes written are a person's
// guess. `pnpm jobs lashings` prints one town alone, tag by tag. What is left out: waiting
// for night, walking to the board, and two jobs that one and the same fish counts for.

import { JOBS, TOWNS, TOWNSFOLK } from '../../packages/content/src/index.ts';
import { CONTENT } from '../../packages/content/src/secret.ts';
import {
  averageGrams,
  boardOf,
  jobMinutes,
  jobPay,
  saleValue,
  tagOf,
} from '../../packages/shared/src/index.ts';
import { PLACES, watersOf } from './places.mjs';
import { playAll } from './play.mjs';
import { rodsAt } from './targets.mjs';

const { fish: FISH, rules, secrets } = CONTENT;
const facts = {
  jobs: JOBS,
  towns: TOWNS,
  people: TOWNSFOLK.people,
  worth: (id) => {
    const species = FISH.find((one) => one.id === id);
    return saleValue(species.pricePerKg, averageGrams(species, rules), rules);
  },
};
const RANKS = CONTENT.rarities.map(({ id }) => id);

/** The place of a town as the balance tool plays it, and what is in a player's hands in the first half of its levels. */
function standing(town, areaId = town.area) {
  // Soundings is the only town of its area, and its area is played as one place under another name.
  const own =
    PLACES.find(({ area, name }) => area === town.area && name.includes(nameOf(town))) ??
    PLACES.find(({ area }) => area === town.area);
  const place = areaId === town.area ? own : PLACES.find(({ area }) => area === areaId);
  const [from, to] = own.levels;
  return { place, rods: rodsAt(Math.round(from + (to - from) / 3)) };
}
const nameOf = ({ id }) => CONTENT.sea.places.find((one) => one.id === id).name;

/** Every way the day may draw a tag that asks for fish: which water, and which share of what bites there counts. */
function drawsOf(ask) {
  const areaId =
    ask.by === 'bring'
      ? FISH.find(({ id }) => id === ask.fish[0]).area
      : (ask.area ?? ask.wants.area);
  const isRare = (least) => (id) =>
    RANKS.indexOf(FISH.find((one) => one.id === id).rarity) >= RANKS.indexOf(least);
  if (ask.waters) return ask.waters.map((id) => ({ areaId, about: `${areaId}/${id}`, water: id }));
  if (ask.fish) {
    return ask.fish.map((id) => ({
      areaId,
      about: id,
      // Whoever knows where one lives goes there.
      water: secrets[id].habitats[0],
      isIt: (one) => one === id,
    }));
  }
  const least = ask.rarity ?? ask.wants?.rarity;
  return [{ areaId, about: null, ...(least && { isIt: isRare(least) }) }];
}

const isFishing = ({ by }) => by === 'catch' || by === 'bring' || by === 'show';

async function rowsOf(town) {
  const asked = JOBS.tags[town.id]
    .filter(({ ask }) => isFishing(ask))
    .flatMap((tag) => drawsOf(tag.ask).map((draw) => ({ tag, draw })));
  const plays = asked.flatMap(({ draw }) => {
    const { place, rods } = standing(town, draw.areaId);
    const { area, habitats } = watersOf(place);
    const own = draw.water ? area.habitats.filter(({ id }) => id === draw.water) : habitats;
    return rods.map((rod) => ({ area, rod, habitats: own }));
  });
  const { rods } = standing(town);
  const played = await playAll(plays, 0.02);
  return asked.map(({ tag, draw }, i) => {
    const each = played.slice(i * rods.length, (i + 1) * rods.length).filter(Boolean);
    const best = each.sort((a, b) => b.fresh.coinsPerHour - a.fresh.coinsPerHour)[0];
    if (!best) return { tag, draw };
    const share = draw.isIt
      ? [...best.chances].reduce((sum, [id, chance]) => sum + (draw.isIt(id) ? chance : 0), 0)
      : 1;
    const { castsPerHour, landed, clean, coinsPerHour, xpPerHour } = best.fresh;
    const anHour = castsPerHour * (tag.ask.clean ? clean : landed) * share;
    const minutes = (60 * (tag.ask.count ?? 1)) / anHour;
    const pay = jobPay(facts, tag, draw.about, town);
    const given = tag.ask.by === 'bring' ? facts.worth(draw.about) * tag.ask.count : 0;
    const fished = { coins: (coinsPerHour * minutes) / 60, xp: (xpPerHour * minutes) / 60 };
    return {
      tag,
      draw,
      minutes,
      pay,
      coins: (fished.coins - given + pay.coins) / fished.coins,
      xp: (fished.xp + pay.xp) / fished.xp,
    };
  });
}

const middle = (all) => [...all].sort((a, b) => a - b)[all.length >> 1];
const only = process.argv[2];
const summary = [];
for (const town of TOWNS) {
  if (only && town.id !== only) continue;
  const rows = await rowsOf(town);
  if (only) {
    console.table(
      rows.map(({ tag, draw, minutes, pay, coins, xp }) => ({
        job: tag.id,
        about: draw.about ?? '',
        written: tag.minutes,
        minutes: minutes?.toFixed(1),
        coins: pay?.coins,
        XP: pay?.xp,
        'all in all': `${coins?.toFixed(2)} / ${xp?.toFixed(2)}`,
      })),
    );
  }
  for (const { tag, draw, minutes } of rows) {
    if (!minutes) console.log(`${tag.id}: nothing to catch with ${draw.about}`);
    else if (minutes > tag.minutes * 1.7 || minutes < tag.minutes / 1.7) {
      console.log(
        `${tag.id} (${draw.about ?? 'anywhere'}): ${minutes.toFixed(1)} minutes, not ${tag.minutes}`,
      );
    }
  }
  const boards = Array.from({ length: 300 }, (_, i) => boardOf(facts, town, 20_800 + i));
  const sum = (of) => boards.flat().reduce((all, job) => all + of(job), 0) / boards.length;
  const tagged = (job) => jobMinutes(facts, tagOf(JOBS, job), job.about, town);
  summary.push({
    town: nameOf(town),
    'an hour of fishing': `${town.hour.coins} / ${town.hour.xp}`,
    'a job, coins / XP': `${Math.round(sum((job) => job.coins) / 8)} / ${Math.round(sum((job) => job.xp) / 8)}`,
    'all eight': `${Math.round(sum((job) => job.coins))} / ${Math.round(sum((job) => job.xp))}`,
    minutes: Math.round(sum(tagged)),
    'fishing jobs, all in all': `${middle(rows.map(({ coins }) => coins)).toFixed(2)} / ${middle(rows.map(({ xp }) => xp)).toFixed(2)}`,
  });
}
console.table(summary);

const favours = JOBS.asked.map((tag) => {
  const at = TOWNSFOLK.people.find(({ id }) => id === tag.person);
  const near = (one) => Math.hypot(one.board.x - at.x, one.board.z - at.z);
  const town = [...TOWNS].sort((a, b) => near(a) - near(b))[0];
  return { town: town.id, minutes: tag.minutes, ...jobPay(facts, tag, null, town) };
});
console.table(
  TOWNS.filter(({ id }) => !only || id === only).map(({ id }) => {
    const own = favours.filter(({ town }) => town === id);
    const mean = (key) => own.reduce((all, one) => all + one[key], 0) / own.length;
    return {
      favours: nameOf({ id }),
      how: own.length,
      minutes: mean('minutes').toFixed(1),
      coins: Math.round(mean('coins')),
      XP: Math.round(mean('xp')),
    };
  }),
);
