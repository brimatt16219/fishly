// What an hour is worth at every place of the sea. Run: pnpm places
//
// The sea is not a straight line: at each level a player has several places to choose from.
// This plays each of them with rods that a player of its levels would have, with what the
// place itself does to a cast counted in: the hour a clock lends, the wait in a shadow that
// has turned, the part of the day a crack is open. It prints coins and XP an hour with
// nothing mastered and with everything, and warns where a place pays far more or far less
// than the others of its levels do for the same player.
//
// `pnpm places moonrake-rod` plays every place with that rod alone, and `pnpm places waters`
// prints each water on its own at the middle of its place's levels. What it leaves out: sailing there, walking about but for
// what `walk` says, traps, moths, quests and what is paid to get in (`docs/design-bible.md`).

import { AREAS, ISLES, RODS } from '../../packages/content/src/index.ts';
import { CONTENT, ODD_DAY_WAIT } from '../../packages/content/src/secret.ts';
import { leastSure, playAll } from './play.mjs';
import { rodsAt } from './targets.mjs';

const { every, boils } = ISLES.kettle;
/** The kettle boils on every third hour, day and night alike. */
const boiling = Object.fromEntries(['dawn', 'day', 'dusk', 'night'].map((t) => [t, boils / every]));
const quiet = Object.fromEntries(Object.entries(boiling).map(([time, share]) => [time, 1 - share]));
const { grin } = CONTENT.crust.beats;
/** A stand-in who creeps about the flats has a shadow at the bobber about four seconds after the last fish; a person needs a little longer. */
const stalked = { wait: CONTENT.shadowOdds.wait, walk: 6 };
/** The wait for somebody who goes after whatever makes fish bite sooner, and is in it for a share of their casts. */
const sooner = (wait, share) => 1 - (1 - wait) * share;
const beam = sooner(ISLES.beam.wait, 0.67);
/** All of an area's waters, with the same thing said of each. */
const all = (areaId, says) =>
  Object.fromEntries(AREAS.find(({ id }) => id === areaId).habitats.map(({ id }) => [id, says]));
/** A bait at the end of a string takes a while to climb. */
const climbs = (share) => ({ walk: Math.round(CONTENT.kite.climbs * share) });

/**
 * Every place, with the levels it is meant for and its waters as a player fishes them who
 * has come for what is special there. Waters are fished alike unless `often` says otherwise.
 */
export const PLACES = [
  { name: 'Lanternquay', area: 'lanternquay', levels: [1, 15] },
  {
    name: 'The Open Palm',
    area: 'near-isles',
    levels: [1, 15],
    waters: {
      hollow: { open: { dusk: 0, night: 0 } },
      'closed-hand': { open: { dawn: 0, day: 0 } },
    },
  },
  {
    name: 'Drizzle End',
    area: 'near-isles',
    levels: [5, 20],
    waters: { 'drizzle-water': { borrowed: { weather: 'rain' } } },
  },
  {
    name: 'Kettle Rock',
    area: 'near-isles',
    levels: [8, 25],
    waters: { kettle: { open: quiet }, 'rolling-boil': { open: boiling } },
  },
  // Whoever goes with the beam is in it for about two casts of three.
  {
    name: 'The Snuffed Light',
    area: 'near-isles',
    levels: [8, 25],
    waters: {
      'lamplit-water': {
        wait: { dusk: beam, night: beam },
      },
    },
  },
  // Shoals come and go: half of the casts are in one.
  {
    name: 'The open sea',
    area: 'open-sea',
    levels: [5, 60],
    waters: all('open-sea', { wait: sooner(CONTENT.shoals.wait, 0.5) }),
  },
  {
    name: 'Windfall Orchard',
    area: 'midway-isles',
    levels: [10, 28],
    waters: { 'windfall-stream': { walk: 3 } },
  },
  { name: 'Long Legs', area: 'midway-isles', levels: [12, 35], waters: { 'under-the-legs': {} } },
  {
    name: 'The Dawdler',
    area: 'midway-isles',
    levels: [12, 40],
    waters: { 'stirred-water': {}, 'shell-pond': {} },
  },
  {
    name: 'The Whistling Arches',
    area: 'midway-isles',
    levels: [15, 45],
    waters: { 'humming-water': { wait: CONTENT.arches.wait } },
  },
  { name: 'Coral Steps', area: 'coral-steps', levels: [15, 35] },
  {
    name: 'Mothwick Wood',
    area: 'midway-isles',
    levels: [18, 38],
    waters: { 'lamplit-pools': {} },
  },
  {
    name: 'Skyglass Flats',
    area: 'far-isles',
    levels: [22, 45],
    waters: {
      'dart-shadow': { ...stalked, often: 5 },
      'leaf-shadow': { ...stalked, often: 4 },
      'kite-shadow': { ...stalked, often: 2 },
    },
  },
  {
    name: 'The Low Hold',
    area: 'far-isles',
    levels: [25, 50],
    waters: { 'lamplit-hold': {}, 'dark-hold': {} },
  },
  { name: 'Raftmarket', area: 'far-isles', levels: [25, 90], waters: { 'raft-shade': {} } },
  // Four fish and the walk between them take about as long as the lid then stays open.
  {
    name: 'Quarterholm',
    area: 'far-isles',
    levels: [30, 60],
    waters: {
      'blossom-pond': { borrowed: { season: 'spring' }, walk: 8 },
      'midsummer-pool': { borrowed: { season: 'summer' }, walk: 8 },
      'leaffall-tarn': { borrowed: { season: 'autumn' }, walk: 8 },
      'ice-hole': { borrowed: { season: 'winter' }, walk: 8 },
      'odd-day': { wait: ODD_DAY_WAIT, often: 8 },
    },
  },
  // The bell rings for half of the time for whoever keeps ringing it, and the light drifts about.
  {
    name: 'Mistmere Fen',
    area: 'mistmere-fen',
    levels: [35, 60],
    waters: all('mistmere-fen', { wait: sooner(CONTENT.lights.wait, 0.6) }),
  },
  {
    name: 'Stopclock',
    area: 'far-isles',
    levels: [40, 75],
    waters: { 'still-hour': { borrowed: { time: 'night' } } },
  },
  { name: 'The Weighhouse', area: 'far-isles', levels: [40, 95], waters: { 'level-water': {} } },
  {
    name: 'Glasswrack',
    area: 'ember-isles',
    levels: [45, 70],
    waters: { 'glass-roots': {}, 'strike-bowl': {} },
  },
  // The lullaby warms the place for three hours of eight.
  {
    name: 'Emberjaw Caldera',
    area: 'emberjaw-caldera',
    levels: [60, 95],
    waters: all('emberjaw-caldera', { wait: sooner(CONTENT.sleeper.wait, 0.33) }),
  },
  {
    name: 'Slagwater Cut',
    area: 'ember-isles',
    levels: [60, 85],
    waters: {
      quench: { wait: sooner(CONTENT.crust.drips.wait, 0.7) },
      'red-cracks': { walk: 4, often: 1 - grin.open / grin.every },
      'the-grin': { often: grin.open / grin.every },
    },
  },
  { name: 'Cinderbloom Beds', area: 'ember-isles', levels: [62, 90], waters: { 'bed-pool': {} } },
  {
    name: 'The Bellows',
    area: 'ember-isles',
    levels: [70, 95],
    // Every breath sends whoever is on the ledges off them and back.
    waters: { 'banked-fire': { walk: 4 }, 'heart-fire': { walk: 4 } },
  },
  {
    name: 'Kitehook Bluff',
    area: 'ember-isles',
    levels: [75, 95],
    waters: { 'low-cloud': climbs(0.18), 'open-air': climbs(0.54), 'high-air': climbs(0.86) },
  },
];

/** A place's waters for `playAll`, with how often each is fished. */
export function watersOf({ area: areaId, waters }) {
  const area = AREAS.find(({ id }) => id === areaId);
  const habitats = area.habitats
    .filter(({ id }) => !waters || waters[id])
    .map((habitat) => ({ ...habitat, ...waters?.[habitat.id] }));
  return { area, habitats };
}

const LEVELS = [3, 10, 20, 30, 45, 60, 75, 90];
/** Past this, over or under the middle of its neighbours, a place is marked. */
const APART = 0.4;

const round = (n) => Math.round(n / 10) * 10;
const middle = (all) => {
  const sorted = [...all].sort((a, b) => a - b);
  const half = sorted.length / 2;
  return sorted.length % 2 ? sorted[Math.floor(half)] : (sorted[half - 1] + sorted[half]) / 2;
};

/** Every place with every rod given: the better of the rods for each, by coins. */
async function playPlaces(asked) {
  const jobs = asked.flatMap(({ place, rods }) =>
    rods.map((rod) => ({ ...watersOf(place), rod, place })),
  );
  const played = await playAll(jobs);
  let next = 0;
  const best = asked.map(({ place, rods, ...rest }) => {
    const each = rods.map((rod) => ({ rod, rates: played[next++] })).filter(({ rates }) => rates);
    each.sort((a, b) => b.rates.fresh.coinsPerHour - a.rates.fresh.coinsPerHour);
    return { ...rest, place, ...each[0] };
  });
  return { best, sure: leastSure(played) };
}

const rowFor = ({ place, rod, rates: { fresh, mastered } }) => ({
  place: place.name,
  levels: place.levels.join(' to '),
  rod: rod.name,
  coins: round(fresh.coinsPerHour),
  XP: round(fresh.xpPerHour),
  'coins, mastered': round(mastered.coinsPerHour),
  'XP, mastered': round(mastered.xpPerHour),
});

async function printLevels() {
  const asked = LEVELS.flatMap((level) =>
    PLACES.filter(({ levels: [from, to] }) => from <= level && level <= to).map((place) => ({
      level,
      place,
      rods: rodsAt(level),
    })),
  );
  const { best, sure } = await playPlaces(asked);
  const far = [];
  for (const level of LEVELS) {
    const here = best.filter((one) => one.level === level);
    const rows = here.map(rowFor);
    const mid = { coins: middle(rows.map((r) => r.coins)), XP: middle(rows.map((r) => r.XP)) };
    for (const row of rows) {
      const off = ['coins', 'XP'].map((what) => row[what] / mid[what] - 1);
      row.beside = off.map((by) => `${by < 0 ? '' : '+'}${Math.round(100 * by)}%`).join(' / ');
      if (off.every((by) => by < -APART) || off.every((by) => by > APART)) {
        far.push(`${row.place} at level ${level}: ${row.beside}`);
      }
    }
    console.log(
      `\nLevel ${level}. An hour; the last column is coins / XP beside the middle place.`,
    );
    console.table(rows.sort((a, b) => b.coins - a.coins));
  }
  console.log(`\nOut by less than ${sure}, 19 times of 20.`);
  if (far.length > 0) {
    console.log(`Far from its neighbours in both coins and XP:\n  - ${far.join('\n  - ')}`);
  }
}

if (import.meta.main) {
  const asked = process.argv[2];
  if (!asked) await printLevels();
  else if (asked === 'waters') {
    const each = PLACES.flatMap((place) => {
      const [from, to] = place.levels;
      return watersOf(place).habitats.map(({ id, name }) => ({
        place: {
          ...place,
          name: `${place.name}: ${name}`,
          waters: { [id]: place.waters?.[id] ?? {} },
        },
        rods: rodsAt(Math.round((from + to) / 2)),
      }));
    });
    const { best, sure } = await playPlaces(each);
    console.table(best.map(rowFor));
    console.log(`Out by less than ${sure}, 19 times of 20.`);
  } else {
    const rod = RODS.find(({ id }) => id === asked);
    if (!rod)
      throw new Error(`There is no rod ${asked}. Name one by its id, such as moonrake-rod.`);
    const { best, sure } = await playPlaces(PLACES.map((place) => ({ place, rods: [rod] })));
    console.table(best.filter(({ rates }) => rates).map(rowFor));
    console.log(`Out by less than ${sure}, 19 times of 20.`);
  }
}
