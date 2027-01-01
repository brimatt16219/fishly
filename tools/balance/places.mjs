// What an hour is worth at every place of the sea. Run: pnpm places
//
// The sea is not a straight line: at each level a player has several places to choose from.
// This plays each of them with rods that a player of its levels would have, with what the
// place itself does to a cast counted in: the hour a clock lends, the wait in a shadow that
// has turned, the part of the day a crack is open. It prints coins and XP an hour with
// nothing mastered and with everything, and warns where a place pays far more or far less
// than the others of its levels do for the same player.
//
// `pnpm places moonrake-rod` plays every place with that rod alone, `pnpm places waters`
// prints each water on its own at the middle of its place's levels, and `pnpm places rods`
// every rod side by side. `pnpm places seen` plays each place by somebody who casts beside no
// fish that is seen, by one who does half of the time, and by one who always does, and
// `pnpm places bird` says what the diving bird brings beside a rod. What it leaves out: sailing there, walking about but for
// what `walk` says, traps, moths and quests (`docs/design-bible.md`).

import {
  AREAS,
  CHOIR,
  ISLES,
  ITHMERE,
  PLACE_TRICKS,
  RODS,
  STORM,
} from '../../packages/content/src/index.ts';
import { CONTENT, ODD_DAY_WAIT } from '../../packages/content/src/secret.ts';
import { averageGrams, birdTable, outlineShares } from '../../packages/shared/src/index.ts';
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
// To rub a window, to stand by a hole while it is sawn, and to walk on, for the six fish of a hole.
const pane = {
  wait: sooner(CONTENT.frost.lantern.wait, 0.2),
  walk: Math.round((CONTENT.frost.hole.seconds + 22) / CONTENT.frost.hole.fish),
};
const beam = sooner(ISLES.beam.wait, 0.67);
/** All of an area's waters, with the same thing said of each. */
const all = (areaId, says) =>
  Object.fromEntries(AREAS.find(({ id }) => id === areaId).habitats.map(({ id }) => [id, says]));
/** A bait at the end of a string takes a while to climb. */
const climbs = (share) => ({ walk: Math.round(CONTENT.kite.climbs * share) });

const paints = Object.fromEntries(
  ['red', 'orange', 'yellow', 'green', 'blue', 'violet', 'rinse'].map((id) => [`paint-${id}`, {}]),
);
const moons = Object.fromEntries(CONTENT.late.moon.phases.map(({ habitat }) => [habitat, {}]));

/**
 * Every place, with the levels it is meant for and its waters as a player fishes them who
 * has come for what is special there. Waters are fished alike unless `often` says otherwise.
 * `fee` is what an hour there takes in coins, such as in fish that are given up. `boss` is
 * one that every catch there stirs: how many until it wakes, the hours that it then takes,
 * and what it pays.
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
  // The cove of Hollowkeel, between the two halves of the ship.
  { name: 'The drowned cove', area: 'near-isles', levels: [8, 28], waters: { 'drowned-cove': {} } },
  {
    name: 'Kettle Rock',
    area: 'near-isles',
    levels: [8, 25],
    waters: { kettle: { open: quiet }, 'rolling-boil': { open: boiling } },
  },
  {
    name: 'The steeping pools',
    area: 'near-isles',
    levels: [8, 28],
    waters: { 'steeping-pools': {} },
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
  {
    // Under every lamp alike, with the stubs lit half of the time and now and then a line by the warm cell.
    name: 'Candlemouth',
    area: 'candlemouth',
    levels: [35, 60],
    waters: {
      ...all('candlemouth', {}),
      ...Object.fromEntries(
        ['stubs', 'stubs-brine', 'stubs-moss', 'stubs-madder'].map((id) => [
          id,
          { wait: sooner(CONTENT.candle.wicks.wait, 0.5) },
        ]),
      ),
      comb: { wait: sooner(CONTENT.candle.cells.wait, 0.4) },
    },
  },
  // The same stream from nine in the evening until four.
  {
    name: 'Windfall Orchard, gone wild',
    area: 'midway-isles',
    levels: [10, 28],
    waters: { 'wild-stream': { walk: 3, open: { dawn: 0, day: 0, dusk: 0 } } },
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
  {
    name: 'Seven Alone',
    area: 'midway-isles',
    levels: [12, 30],
    waters: { 'between-neighbours': {} },
  },
  // Somebody who keeps still fishes on the way down and then stays by the light. Those in a hurry have the shade.
  {
    name: 'Toadstools',
    area: 'midway-isles',
    levels: [18, 40],
    waters: { 'cap-shade': { often: 1 }, 'half-light': { often: 1.5 }, 'toad-light': { often: 4 } },
  },
  // Water for the first rods. What the town has for the later ones is not built yet.
  {
    name: 'Upper Crust',
    area: 'midway-isles',
    levels: [10, 30],
    waters: { marmalade: {} },
  },
  {
    // As one goes through the water from dawn on.
    name: 'The Lowering',
    area: 'midway-isles',
    levels: [30, 70],
    waters: {
      'brim-water': { often: 8 },
      'ledge-water': { often: 15 },
      'old-water': { often: 25 },
    },
  },
  {
    name: 'The Rest of Winter',
    area: 'far-isles',
    levels: [92, 115],
    waters: { 'first-thaw': {}, 'black-pool': { often: 2 }, 'under-lights': { often: 4 } },
  },
  {
    name: 'The Upturned Glass',
    area: 'far-isles',
    levels: [70, 100],
    waters: { 'running-sand': { often: 3 }, 'neck-pool': {}, 'last-minute': { often: 2 } },
  },
  // Shares of each part of the day in which the sea is over the street, on its way, or gone.
  {
    name: 'Ebb Street',
    area: 'midway-isles',
    levels: [30, 55],
    waters: {
      'street-high': { open: { dawn: 0.33, day: 0.6, dusk: 0, night: 0.62 } },
      'turning-tide': { often: 3, open: { dawn: 0.3, day: 0.09, dusk: 0.29, night: 0.11 } },
      'gate-pool': { open: { dawn: 0.37, day: 0.31, dusk: 0.71, night: 0.27 } },
      'kept-tub': { often: 2, walk: 4, open: { dawn: 0.37, day: 0.31, dusk: 0.71, night: 0.27 } },
      'cellar-tide': {},
    },
  },
  // Each age of the wood is there a fifth of the time, whoever pushes it on.
  {
    name: 'The Overnight Wood',
    area: 'midway-isles',
    levels: [22, 50],
    waters: {
      'pond-seed': {},
      'pond-spring': {},
      'pond-summer': {},
      'pond-orchard': {},
      'pond-winter': {},
    },
  },
  // Its nights from the summer on, from nine until five.
  {
    name: 'The Overnight Wood, wicked',
    area: 'midway-isles',
    levels: [22, 50],
    waters: Object.fromEntries(
      CONTENT.fleeting.wood.ages.flatMap(({ wicked }) => {
        const { bites } = CONTENT.fleeting.wood.wicked;
        return wicked ? [[wicked, { bites, open: { dawn: 0, day: 0, dusk: 0 } }]] : [];
      }),
    ),
  },
  {
    name: 'The Half-Made Island',
    area: 'midway-isles',
    levels: [22, 50],
    waters: { 'drawn-end': {}, 'nailed-middle': {}, 'painted-end': {} },
  },
  {
    name: 'Enough',
    area: 'late-isles',
    levels: [160, 230],
    waters: { 'gilt-water': {}, 'plain-water': {} },
  },
  {
    name: 'The Lantern Drift',
    area: 'undertow',
    levels: [130, 230],
    waters: { 'drift-dark': {}, 'drift-lights': {}, 'set-light': {} },
  },
  { name: 'The rain bowls', area: 'near-isles', levels: [8, 30], waters: { 'rain-bowl': {} } },
  {
    name: 'Doubtful Isle',
    area: 'midway-isles',
    levels: [30, 60],
    waters: { 'doubtful-water': {} },
  },
  {
    name: 'Brightfoot',
    area: 'midway-isles',
    levels: [30, 60],
    waters: { 'warm-light': {}, 'green-light': {}, 'cold-light': {} },
  },
  // The pool from when the lantern has come to it: at about the middle of the night.
  {
    name: 'The Unmoved',
    area: 'far-isles',
    levels: [100, 140],
    waters: {
      'stone-canal': {},
      'lantern-pool': { often: 3, open: { dawn: 0, day: 0, dusk: 0, night: 0.6 } },
    },
  },
  // For somebody who lays what they like: wrong as often as right, once every bone is found.
  {
    name: 'Brushwork Cove',
    area: 'far-isles',
    levels: [55, 90],
    waters: {
      'chalk-cove': { open: { dawn: 1, day: 1, dusk: 0.5, night: 0 } },
      'wrong-beast': { often: 2, open: { dawn: 0, day: 0, dusk: 0.5, night: 0.6 } },
      'right-beast': { often: 2, open: { dawn: 0, day: 0, dusk: 0, night: 0.4 } },
    },
  },
  // For somebody who comes at dusk and stays on a stone; by day alone there is one part.
  {
    name: "Everybody's Evening",
    area: 'midway-isles',
    levels: [1, 300],
    waters: {
      'some-listen': {},
      'many-listen': { often: 2, open: { dawn: 0, day: 0, dusk: 0.3, night: 0.2 } },
      'all-listen': { often: 3, open: { dawn: 0, day: 0, dusk: 0.5, night: 0.4 } },
    },
  },
  // For somebody who hits a ring about every other minute, and has tea once in five.
  {
    name: 'Fort Pretend',
    area: 'near-isles',
    levels: [8, 30],
    waters: {
      'fort-strait': {},
      'dazed-water': { often: 2, open: { dawn: 0.3, day: 0.3, dusk: 0.3, night: 0.3 } },
      'truce-water': { often: 3, open: { dawn: 0.2, day: 0.2, dusk: 0.2, night: 0.2 } },
    },
  },
  // For somebody who says every other strike rightly and otherwise fishes in the pool that woke.
  {
    name: 'Copperwood',
    area: 'far-isles',
    levels: [130, 180],
    waters: {
      'copper-pool': {},
      'woken-pool': { often: 2, open: { dawn: 0.38, day: 0.38, dusk: 0.38, night: 0.38 } },
      'called-pool': { often: 4, open: { dawn: 0.5, day: 0.5, dusk: 0.5, night: 0.5 } },
    },
  },
  // It hums for one hour of every four, and somebody who waits for it fishes the dry middle meanwhile.
  {
    name: 'The Upbeat',
    area: 'midway-isles',
    levels: [15, 45],
    waters: { 'dry-middle': { often: 2 }, 'under-the-cloud': {}, 'humming-middle': {} },
  },
  {
    name: 'Lodestone Rock',
    area: 'far-isles',
    levels: [105, 175],
    waters: {
      'sliding-water': {},
      'among-nails': { often: 2 },
      'anchor-side': { often: 2 },
      'stone-foot': { often: 3 },
    },
  },
  {
    name: 'Dullstone',
    area: 'far-isles',
    levels: [105, 150],
    waters: {
      'dull-pool': {},
      'pool-by-violet': { often: 3 },
      'pool-by-amber': { often: 3 },
      'pool-by-green': { often: 4 },
    },
  },
  { name: 'Lashings', area: 'lashings', levels: [5, 30], waters: { dregs: {} } },
  { name: 'Coral Steps', area: 'coral-steps', levels: [15, 35] },
  // For whoever has whispers of their own there, and rings for them.
  {
    name: 'The Cloakroom',
    area: 'near-isles',
    levels: [30, 60],
    waters: { 'cloak-pool': {}, 'old-whispers': { often: 5 } },
  },
  // Whoever runs after a cup is beside it for about two casts of three.
  {
    name: 'The Scullery',
    area: 'scullery',
    levels: [15, 35],
    waters: { sink: {}, 'cup-wake': { wait: sooner(CONTENT.cups.wait, 0.67), walk: 4 } },
  },
  // Down there by night alone, and whoever is in may stay.
  {
    name: 'Lookaway Harbour',
    area: 'midway-isles',
    levels: [60, 100],
    waters: { 'lookaway-harbour': {} },
  },
  {
    name: 'The Grand Canal',
    area: 'midway-isles',
    levels: [50, 100],
    waters: { 'grand-canal': {} },
  },
  {
    name: 'The Basin',
    area: 'midway-isles',
    levels: [45, 110],
    waters: { 'the-basin': {} },
  },
  {
    name: 'The Warm Outflow',
    area: 'midway-isles',
    levels: [45, 110],
    waters: { 'warm-outflow': {} },
  },
  {
    name: 'The Quiet Canals',
    area: 'midway-isles',
    levels: [30, 90],
    waters: { 'quiet-canals': {} },
  },
  {
    name: 'The Dimwater',
    area: 'midway-isles',
    levels: [18, 45],
    waters: { dimwater: {} },
  },
  {
    name: 'The Afterglow',
    area: 'midway-isles',
    levels: [25, 50],
    waters: { 'afterglow-pool': {} },
  },
  {
    name: 'The roof cistern',
    area: 'midway-isles',
    levels: [60, 100],
    waters: { 'roof-cistern': {} },
  },
  { name: 'Undersold', area: 'undersold', levels: [20, 60], waters: { 'coin-pool': {} } },
  // Those that carry one about (task 5.17). A river one drifts down, and a mine by rail.
  {
    name: 'The Long Way',
    area: 'near-isles',
    levels: [20, 45],
    waters: {
      'the-trickle': {},
      'idle-reeds': {},
      'the-chatter': {},
      'the-broad': {},
      'short-dark': {},
      'long-meadow': {},
      'the-brackish': {},
    },
  },
  {
    name: 'Ninepenny',
    area: 'midway-isles',
    levels: [40, 65],
    waters: { 'under-trestle': {}, 'blue-sump': {}, 'yellow-sump': {}, 'red-sump': {} },
  },
  {
    name: 'The Overlock',
    area: 'far-isles',
    levels: [75, 110],
    waters: { 'lift-drip': {}, 'upper-lake': {} },
  },
  // Under the Weighhouse, for whoever has lost a fish. Without the fish that they lost, which come first.
  { name: 'The Unlanded', area: 'hearsay', levels: [20, 100], waters: { 'other-shore': {} } },
  // Inside a whale: her pool, and the water of the porch among the boats, which has the small ones only.
  // Whoever has the lamp lets the line down beside a fish for most of their casts.
  {
    name: 'The Green',
    area: 'half-pint',
    levels: [50, 90],
    waters: { 'the-green': { wait: sooner(CONTENT.halfPint.wait, 0.7), walk: 3 } },
  },
  // Whoever keeps nudging them has a bump go by between one cast and the next.
  {
    name: 'The Corks',
    area: 'half-pint',
    levels: [70, 105],
    waters: { 'the-corks': { wait: sooner(CONTENT.halfPint.wait, 0.7), walk: 3 } },
  },
  { name: 'Shut Till June', area: 'half-pint', levels: [90, 140], waters: { 'out-of-season': {} } },
  {
    name: 'The Snow',
    area: 'half-pint',
    levels: [90, 140],
    waters: { 'the-snow': { wait: sooner(CONTENT.halfPint.wait, 0.7), walk: 3 } },
  },
  {
    name: 'The Lamps',
    area: 'half-pint',
    levels: [140, 210],
    waters: { 'the-lamps': { wait: sooner(CONTENT.halfPint.wait, 0.7), walk: 3 } },
  },
  {
    name: 'The Road',
    area: 'half-pint',
    levels: [210, 300],
    waters: { 'the-road': { wait: sooner(CONTENT.halfPint.wait, 0.7), walk: 3 } },
  },
  {
    name: 'The Swallow',
    area: 'the-swallow',
    levels: [10, 45],
    waters: { 'belly-pool': {}, 'berth-water': {} },
  },
  // The caves under the old islands. The first takes a first rod only, from anybody; in the second one
  // goes from coral to coral, a few casts to each; the third has half of its lamps lit of an evening;
  // in the last everybody walks over to the other pool every three minutes.
  {
    name: 'The First Rods',
    area: 'one-root',
    levels: [1, 15],
    rod: 'driftwood-rod',
    waters: { 'first-water': {} },
  },
  {
    name: 'The Borrowed Light',
    area: 'one-root',
    levels: [15, 35],
    waters: Object.fromEntries(
      CONTENT.caves.lent.corals.map(({ habitat }) => [habitat, { walk: 2 }]),
    ),
  },
  {
    name: 'The Cuttings',
    area: 'one-root',
    levels: [35, 60],
    waters: { 'peat-heart': { wait: sooner(CONTENT.caves.cuttings.wait.lit, 0.5) } },
  },
  {
    name: 'The Springs',
    area: 'one-root',
    levels: [60, 95],
    waters: { 'left-spring': { walk: 1 }, 'right-spring': { walk: 1 } },
  },
  {
    name: 'The Ice Larder',
    area: 'one-root',
    levels: [95, 135],
    waters: { 'larder-melt': {} },
  },
  // Up for ten minutes in the game's day of twenty-four: that much of it for the well, the
  // rest of it in her lee.
  {
    name: 'Turnturtle',
    area: 'one-root',
    levels: [100, 150],
    waters: { 'turtle-lee': { often: 14 / 24 }, 'fish-well': { often: 10 / 24 } },
  },
  // Behind a door that opens at level 60.
  { name: 'The Low Harbour', area: 'low-harbour', levels: [60, 95], waters: { 'sunk-light': {} } },
  // Up the third gangway, for whoever both the living crews swear by: some forty hours of their work.
  // A round of drinks keeps the dead quiet for about half of the time.
  {
    name: 'The Unpaid Bill',
    area: 'unpaid-bill',
    levels: [60, 95],
    waters: { 'long-drop': { wait: sooner(CONTENT.bill.quiet.wait, 0.5) } },
  },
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
  // Its own caves alone: the halls of candles and the lake above have rows of their own.
  {
    name: 'Glowering',
    area: 'far-isles',
    levels: [60, 150],
    waters: {
      'nave-well': {},
      'curtain-water': {},
      'garden-water': {},
      'points-water': {},
      'parlour-water': {},
      'lit-shallows': { often: 2 },
      'dark-reach': {},
      'beams-water': {},
      'last-water': { often: 2 },
    },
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
    boss: {
      catches: CONTENT.bossSecrets[ITHMERE.id].stir.catches,
      hours: 0.18,
      ...ITHMERE.prizes.won,
    },
  },
  {
    name: 'Stopclock',
    area: 'far-isles',
    levels: [40, 75],
    waters: { 'still-hour': { borrowed: { time: 'night' } } },
  },
  // The stone takes three or four of the cheapest fish in the bag for ten minutes of the pool.
  {
    name: 'The Weighhouse',
    area: 'far-isles',
    levels: [40, 95],
    waters: { 'level-water': {} },
    fee: 540,
  },
  {
    name: 'Glasswrack',
    area: 'ember-isles',
    levels: [45, 70],
    waters: { 'glass-roots': {}, 'strike-bowl': {} },
  },
  // The lullaby warms the place for three hours of eight.
  // Behind its doors and on its Moss. Seeing somebody home takes a minute out of every four,
  // and its light holds for nearly three.
  {
    name: 'Mistmere Within',
    area: 'mistmere-within',
    levels: [35, 60],
    waters: {
      'flooded-kitchen': {},
      'second-bell': {},
      homelight: { wait: CONTENT.homes.lit.wait, walk: 9 },
      'high-water': {},
    },
  },
  {
    name: 'Emberjaw Caldera',
    area: 'emberjaw-caldera',
    levels: [60, 95],
    waters: all('emberjaw-caldera', { wait: sooner(CONTENT.sleeper.wait, 0.33) }),
  },
  // A window in the ice is rubbed and a hole sawn in under a minute, and is good for six fish. The
  // lantern, which every catch there fills, warms the whole of him for a fifth of the time.
  {
    name: 'Frostspire Reach',
    area: 'frostspire-reach',
    levels: [95, 135],
    waters: {
      ...all('frostspire-reach', { wait: sooner(CONTENT.frost.lantern.wait, 0.2) }),
      'sliver-pane': { ...pane, often: 5 },
      'broad-pane': { ...pane, often: 4 },
      'dark-pane': { ...pane, often: 2 },
      'melted-sky': { often: 2 },
      'lit-sky': { often: 0.6 },
    },
  },
  // The river is up for about a third of the day: while the clock has it rain, and a while after.
  {
    name: 'Swelter',
    area: 'swelter',
    levels: [95, 145],
    waters: {
      'steeped-river': { often: 0.66 },
      'risen-river': { borrowed: { weather: 'rain' }, often: 0.34 },
      'pad-shade': { often: 0.4 },
    },
  },
  {
    // One who carries five jugs down, fishes until it has run off, and goes up again: that
    // takes most of a minute and a half, over the fourteen casts or so that a pour lasts.
    name: 'Swelter, the Basin',
    area: 'swelter',
    levels: [95, 145],
    waters: Object.fromEntries(
      CONTENT.pour.roads.map(({ habitat }) => [habitat, { poured: CONTENT.pour.whole, walk: 6 }]),
    ),
  },
  // Nobody casts there without what is picked after dark.
  {
    name: 'Swelter, the Huff',
    area: 'swelter',
    levels: [95, 145],
    waters: { 'sulk-pool': { open: { dawn: 0, day: 0, dusk: 1 / 3 } } },
  },
  // Five waters, one at a time, by a wheel at the head of the stairs.
  {
    name: 'Swelter, behind the fall',
    area: 'swelter',
    levels: [95, 145],
    waters: Object.fromEntries(CONTENT.temple.rains.map(({ habitat }) => [habitat, { walk: 1 }])),
  },
  // The deep of the lake is for whoever has been lifted over it, or flown up to the ledge. The hollows
  // hold water from the evening until six, after a ring that somebody made full: every third, say.
  {
    name: 'Old Daylight',
    area: 'old-daylight',
    levels: [140, 195],
    waters: {
      ...all('old-daylight'),
      'daylight-deep': { often: 0.6 },
      'ring-hollows': { often: 1 / 3, open: { dawn: 0, day: 0, dusk: 0.2 } },
    },
  },
  // An isle hangs high for three minutes, and its water then falls where it does not at rest: who
  // tugs has met waters half of the time, and the ponds of the isles for the rest.
  {
    name: 'The Dangles',
    area: 'the-dangles',
    levels: [185, 260],
    waters: { ...all('the-dangles'), 'met-waters': { often: 0.5 } },
  },
  // Out in a punt there is nothing but the one water.
  {
    name: 'The Dangles, on the cloud',
    area: 'the-dangles',
    levels: [185, 260],
    waters: { 'cloud-sea': {} },
  },
  // Seven waves take 103 seconds. The basins hold for 50 of them, in which fish bite sooner, and four are
  // bright: whoever has come for them goes from one to the next, and casts into what is left between waves.
  {
    name: 'Stormcrown Isles',
    area: 'stormcrown-isles',
    levels: [135, 180],
    waters: {
      'lee-water': { often: 0.5 },
      'wild-sea': { often: 0.5 },
      'eye-water': { often: 0.5 },
    },
  },
  {
    name: 'Stormcrown, the Terraces',
    area: 'stormcrown-isles',
    levels: [135, 180],
    waters: {
      'slate-basin': { often: 0.4 },
      'seventh-basin': { often: 0.2, walk: 1 },
      'bright-basin': { often: 0.4, walk: 2 },
    },
  },
  // From up there, in glass clogs, the great basins are cast into while they are full, and the low ones between.
  {
    name: 'Stormcrown, in Glass Clogs',
    area: 'stormcrown-isles',
    levels: [140, 180],
    waters: {
      'slate-basin': { often: 0.35 },
      'great-basin': { often: 0.35, walk: 2 },
      'glass-pool': { often: 0.15 },
      'woken-pool': { often: 0.15, walk: 1 },
    },
  },
  // Whoever stays at the pool on top, whose beads fill until a fish surely wears its coat (5.103).
  {
    name: 'Stormcrown, the charged pool',
    area: 'stormcrown-isles',
    levels: [140, 180],
    charge: {
      ...PLACE_TRICKS.charge,
      strikes: 3600 / ((CONTENT.world.dayLengthSeconds * STORM.clock.every) / 24),
    },
    waters: { 'glass-pool': { often: 0.5 }, 'woken-pool': { often: 0.5 } },
  },
  // One side of the Nave is always full. Whoever counts strokes stands by the loud voice for about
  // half of their casts, and walks over as it changes.
  {
    name: 'The Sunken Choir, the Nave',
    area: 'sunken-choir',
    levels: [180, 235],
    waters: Object.fromEntries(
      ['treble-pool', 'alto-pool', 'tenor-pool', 'bass-pool'].map((id) => [
        id,
        { wait: sooner(CHOIR.song.loud.wait, 0.5), walk: 1 },
      ]),
    ),
  },
  {
    name: 'The Sunken Choir, the city',
    area: 'sunken-choir',
    levels: [180, 235],
    waters: {
      'launching-pool': {},
      'drowned-streets': { walk: 1 },
      'quench-pool': {},
      'under-the-rose': {},
    },
  },
  // Round and round with it, and now and then out of it to begin again.
  {
    name: 'The Sunken Choir, the whirl',
    area: 'sunken-choir',
    levels: [180, 235],
    waters: { 'whirling-sea': { walk: 3 } },
  },
  // Each depth from the ledge that lies beside it. Seconds of letting down are walked seconds here,
  // and what depth takes from the start of a catch is not reckoned. In the Ink the light that
  // answers is within a cast for about half of them. His water is fished from the brink, one mark down.
  {
    name: 'The Godsdeep',
    area: 'godsdeep',
    levels: [235, 300],
    waters: {
      'first-rope': { walk: 1 },
      'last-daylight': { walk: 1 },
      'table-water': {},
      'the-ink': { wait: sooner(CONTENT.godsdeep.answer.wait, 0.5), walk: 2 },
      'his-water': { wait: 1 + CONTENT.godsdeep.line.slower, walk: 2 },
    },
  },
  { name: 'The Paintbox', area: 'godsdeep', levels: [270, 300], waters: paints },
  // Whoever comes to Hush keeps still there for most of a stay.
  {
    name: 'Hush',
    area: 'late-isles',
    levels: [200, 260],
    waters: { 'hush-water': { often: 0.4 }, 'dead-quiet': { often: 0.6 } },
  },
  // Six fish for a pull at the plug, and then four minutes at the bottom.
  {
    name: 'The Plughole',
    area: 'undertow',
    levels: [180, 260],
    waters: {
      'falls-top': { often: 0.25 },
      'falls-middle': { often: 0.25 },
      'falls-low': { often: 0.25 },
      'plug-bed': { often: 0.25, walk: 6 },
    },
  },
  // Six right notes and more for three minutes of a voice.
  {
    name: 'The Rehearsal',
    area: 'undertow',
    levels: [170, 220],
    waters: {
      rehearsal: { often: 0.1 },
      'rehearsal-low': { often: 0.22, walk: 5 },
      'rehearsal-middle': { often: 0.22, walk: 5 },
      'rehearsal-high': { often: 0.22, walk: 5 },
      'rehearsal-chord': { often: 0.24, walk: 5 },
    },
  },
  {
    name: 'The Upright Fleet',
    area: 'undertow',
    levels: [190, 250],
    waters: {
      'fleet-dark': { often: 0.1 },
      'galley-window': { often: 0.22 },
      'cabin-window': { often: 0.22 },
      'hold-window': { often: 0.22 },
      'dressed-fleet': { often: 0.24, walk: 3 },
    },
  },
  // One night of eight for each moon, and an evening's way there: they are fished alike here.
  { name: 'The Moon Basin', area: 'late-isles', levels: [225, 290], waters: moons },
  { name: 'The Bay of Stars', area: 'late-isles', levels: [200, 300], waters: { 'star-deep': {} } },
  { name: 'The hung water', area: 'late-isles', levels: [200, 300], waters: { 'hung-water': {} } },
  { name: 'The Hollow', area: 'late-isles', levels: [200, 300], waters: { 'heart-water': {} } },
  // It curls for two minutes out of four.
  {
    name: 'The Soft Landing',
    area: 'late-isles',
    levels: [250, 300],
    waters: { 'toe-water': { often: 0.5 }, 'toe-stirred': { often: 0.5, walk: 2 } },
  },
  // A dream lasts five minutes, the last of them the best, and then it is round to his ear again.
  {
    name: 'Emberjaw Within',
    area: 'emberjaw-within',
    levels: [60, 95],
    waters: {
      'ear-water': {},
      ...Object.fromEntries(
        CONTENT.dreams.words.map(({ habitat }) => [
          habitat,
          {
            wait: sooner(
              CONTENT.dreams.deepest.wait,
              CONTENT.dreams.deepest.last / CONTENT.dreams.lasts,
            ),
            walk: 3,
          },
        ]),
      ),
    },
  },
  // The five books of the Lending Rocks. A tune is played back about once in a minute and a half.
  {
    name: 'Forty Tunes',
    area: 'lending-rocks',
    levels: [45, 75],
    waters: { 'tune-pool': { wait: sooner(CONTENT.lending.tunes.wait, 0.75), walk: 3 } },
  },
  {
    name: 'History of Bang',
    area: 'lending-rocks',
    levels: [75, 110],
    // Somebody who fishes counts two strikes of five right, and lets the others go by.
    charge: { ...CONTENT.lending.bang, strike: CONTENT.lending.bang.right, strikes: 60 },
    waters: { 'bang-pool': { walk: 3 } },
  },
  {
    name: 'Mind Your Fingers',
    area: 'lending-rocks',
    levels: [110, 160],
    waters: { 'finger-pool': { bites: CONTENT.lending.fingers.bites } },
  },
  {
    name: 'Read by a Window',
    area: 'lending-rocks',
    levels: [160, 230],
    waters: { 'window-pool': { wait: CONTENT.lending.light.wait, walk: 1.5 } },
  },
  {
    name: 'Errata',
    area: 'lending-rocks',
    levels: [230, 300],
    waters: { 'errata-pool': { wait: sooner(CONTENT.lending.errata.wait, 0.6), walk: 1.5 } },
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

const LEVELS = [3, 10, 20, 30, 45, 60, 75, 90, 110, 140, 165, 200, 230, 260, 285];
/** Past this, over or under the middle of its neighbours, a place is marked. */
const APART = 0.4;

/** How much more the pool's sure coat brings, as a share: its fish wears nothing that chance gave it besides. */
function chargedShare(fishPerHour, { full, fish, strike, coat, strikes }) {
  const coats = (fishPerHour * fish + strikes * strike) / (full + fish);
  const price = CONTENT.variants.coats.find(({ id }) => id === coat).price;
  // What chance dresses fish in adds about a quarter to all of them (`pnpm pacing`).
  return (coats / fishPerHour) * (price / 1.24 - 1);
}

/** What an hour at a place comes to in all, from what fishing there brings (`playAll`). */
export function hourOf(
  { fee = 0, boss, charge },
  { castsPerHour: casts, coinsPerHour, xpPerHour: xp },
) {
  const coins = (coinsPerHour - fee) * (charge ? 1 + chargedShare(casts, charge) : 1);
  if (!boss) return { casts, coins, xp };
  const hours = boss.catches / casts;
  const whole = hours + boss.hours;
  return {
    casts: boss.catches / whole,
    coins: (coins * hours + boss.coins) / whole,
    xp: (xp * hours + boss.xp) / whole,
  };
}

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

const rowFor = ({ place, rod, rates }) => {
  const [fresh, mastered] = [rates.fresh, rates.mastered].map((one) => hourOf(place, one));
  return {
    place: place.name,
    levels: place.levels.join(' to '),
    rod: rod.name,
    coins: round(fresh.coins),
    XP: round(fresh.xp),
    'coins, mastered': round(mastered.coins),
    'XP, mastered': round(mastered.xp),
  };
};

/** The same for the fishing alone. A place with a boss has a row of its own for that. */
const plainRow = (one) => rowFor({ ...one, place: { ...one.place, boss: undefined } });

async function printLevels() {
  const asked = LEVELS.flatMap((level) =>
    PLACES.filter(({ levels: [from, to] }) => from <= level && level <= to).map((place) => ({
      level,
      place,
      rods: place.rod ? RODS.filter(({ id }) => id === place.rod) : rodsAt(level),
    })),
  );
  const { best, sure } = await playPlaces(asked);
  const far = [];
  for (const level of LEVELS) {
    const here = best.filter((one) => one.level === level);
    const rows = here.map(plainRow);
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
    rows.sort((a, b) => b.coins - a.coins);
    for (const one of here.filter(({ place }) => place.boss)) {
      rows.push({ ...rowFor(one), place: `${one.place.name}, with its boss whenever it wakes` });
    }
    console.table(rows);
  }
  console.log(`\nOut by less than ${sure}, 19 times of 20.`);
  if (far.length > 0) {
    console.log(`Far from its neighbours in both coins and XP:\n  - ${far.join('\n  - ')}`);
  }
}

/** Every rod in the same waters: the three of Mistmere Fen, and the lava of Emberjaw Caldera for those that may. */
async function printRods() {
  const rods = [...RODS].sort((a, b) => (a.worth ?? a.price) - (b.worth ?? b.price));
  const of = (id) => AREAS.find((area) => area.id === id);
  const [fen, caldera] = [of('mistmere-fen'), of('emberjaw-caldera')];
  const lava = caldera.habitats.filter(({ liquid }) => liquid === 'lava');
  const played = await playAll([
    ...rods.map((rod) => ({ area: fen, rod })),
    ...rods.map((rod) => ({ area: caldera, rod, habitats: lava })),
  ]);
  console.table(
    rods.map((rod, i) => {
      const [{ fresh }, inLava] = [played[i], played[rods.length + i]?.fresh];
      return {
        rod: rod.name,
        path: rod.path,
        'price or worth': rod.worth ?? rod.price,
        coins: round(fresh.coinsPerHour),
        XP: round(fresh.xpPerHour),
        clean: `${Math.round(100 * fresh.clean)}%`,
        casts: Math.round(fresh.castsPerHour),
        kg: rod.stats.strength,
        'in lava': inLava ? `${round(inLava.coinsPerHour)} / ${round(inLava.xpPerHour)}` : '',
      };
    }),
  );
  console.log(`Out by less than ${leastSure(played)}, 19 times of 20. Mistmere Fen, an hour.`);
}

/** What it is worth to cast beside fish that are seen: never, as in every other table, half of the time, and always. */
async function printSeen() {
  const asked = PLACES.flatMap((place) => {
    const [from, to] = place.levels;
    const [rod] = rodsAt(Math.round((from + to) / 2)).slice(-1);
    return [0, 0.5, 1].map((looks) => ({ ...watersOf(place), rod, looks }));
  });
  const played = await playAll(asked, 0.005);
  console.table(
    PLACES.flatMap((place, i) => {
      const [never, half, always] = played.slice(i * 3, i * 3 + 3).map((one) => one?.fresh);
      if (!never) return [];
      const beside = (one, what) => `${(100 * (one[what] / never[what] - 1)).toFixed(1)}%`;
      return {
        place: place.name,
        rod: asked[i * 3].rod.name,
        'coins, never': round(never.coinsPerHour),
        half: beside(half, 'coinsPerHour'),
        always: beside(always, 'coinsPerHour'),
        'XP, never': round(never.xpPerHour),
        'half ': beside(half, 'xpPerHour'),
        'always ': beside(always, 'xpPerHour'),
      };
    }),
  );
  console.log(`Out by less than ${leastSure(played)}, 19 times of 20. An hour.`);
}

/** Of a person's dives, so many bring up a fish; and of those, so many are let go over a skimmer. */
const BIRD_HITS = 0.75;
const BIRD_SKIMS = 0.35;

/**
 * What the diving bird brings in an hour, beside the best rod of the level fishing all of
 * it in the same area: for somebody who sends it out whenever it is rested, and as if it
 * never tired at all. Plain fish, so a coat now and then comes on top, as with the traps.
 */
async function printBird() {
  const { bird, areas, rarities, rules } = CONTENT;
  const hours = 3600 / bird.rests;
  const asked = [
    ['Lanternquay', 26],
    ['Long Legs', 26],
    ['Coral Steps', 30],
    ['The open sea', 35],
    ['Mistmere Fen', 45],
    ['Quarterholm', 45],
  ].map(([name, level]) => {
    const place = PLACES.find((one) => one.name === name);
    return { place, level, rods: rodsAt(level) };
  });
  const { best } = await playPlaces(asked);
  const worth = (into, seen) =>
    birdTable(CONTENT, into, seen).reduce(
      (sum, { fish, chance }) => {
        const { baseXp } = areas.find(({ id }) => id === fish.area);
        const { xp } = rarities.find(({ id }) => id === fish.rarity);
        sum.coins += (chance * fish.pricePerKg * averageGrams(fish, rules)) / 1000;
        sum.xp += chance * baseXp * xp * bird.xp;
        sum.all += chance;
        return sum;
      },
      { coins: 0, xp: 0, all: 0 },
    );
  const rows = best.map(({ place, level, rod, rates }) => {
    const { area, habitats } = watersOf(place);
    const sums = { coins: 0, xp: 0, share: 0 };
    for (const { id: habitat } of habitats) {
      for (const time of ['dawn', 'day', 'dusk', 'night']) {
        const into = { area: area.id, habitat, time, weather: 'clear', season: 'summer' };
        const shares = [
          ...outlineShares(CONTENT, into).filter(({ id }) => id !== 'great'),
          { id: 'skim', share: BIRD_SKIMS / (1 - BIRD_SKIMS) },
        ];
        for (const { id, share } of shares) {
          const one = worth(into, id);
          if (one.all === 0) continue;
          sums.coins += share * one.coins;
          sums.xp += share * one.xp;
          sums.share += share;
        }
      }
    }
    const [coins, xp] = [sums.coins / sums.share, sums.xp / sums.share];
    const fishes = hourOf({ ...place, boss: undefined }, rates.fresh);
    const an = (each) => round(hours * BIRD_HITS * each);
    return {
      place: place.name,
      level,
      'dives an hour': hours,
      coins: an(coins),
      XP: an(xp),
      rod: rod.name,
      'its coins': round(fishes.coins),
      'its XP': round(fishes.xp),
      'bird beside it': `${Math.round((100 * hours * BIRD_HITS * coins) / fishes.coins)}% / ${Math.round((100 * hours * BIRD_HITS * xp) / fishes.xp)}%`,
      'if it never tired': `${Math.round((100 * (3600 / DIVE_SECONDS) * BIRD_HITS * coins) / fishes.coins)}% / ${Math.round((100 * (3600 / DIVE_SECONDS) * BIRD_HITS * xp) / fishes.xp)}%`,
    };
  });
  console.table(rows);
  console.log('The first six dives of an hour are more, once: a rested bird is good for six.');
}
/** From holding the button to the fish on its card, and on to the next fish one sees. */
const DIVE_SECONDS = 14;

if (import.meta.main) {
  const asked = process.argv[2];
  if (!asked) await printLevels();
  else if (asked === 'seen') await printSeen();
  else if (asked === 'bird') await printBird();
  else if (asked === 'rods') await printRods();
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
    console.table(best.map(plainRow));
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
