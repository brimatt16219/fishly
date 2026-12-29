import { emberjaw } from './caldera.ts';
import { placeNamed } from './districts.ts';
import { STEPS } from './maps/coralSteps.ts';
import { JAW } from './maps/emberjawCaldera.ts';
import { at } from './maps/quayPlaces.ts';
import { LAWN } from './maps/rows.ts';
import { onSpire } from './places/choir/at.ts';
import { onDangles } from './places/dangles/at.ts';
import { onReach, LEVEL as REACH } from './places/frostspireReach/at.ts';
import { onSoundings } from './places/godsdeep/at.ts';
import { inSea, LEVEL as LASHINGS, QUAY } from './places/lashings/at.ts';
import { onDaylight } from './places/oldDaylight/at.ts';
import { onCrown } from './places/stormcrown/at.ts';
import { onSwelter } from './places/swelter/at.ts';
import type { TownId } from './postTypes.ts';
import { SEA } from './sea.ts';
import type { HiddenPlace, Title } from './types.ts';

/**
 * Twelve crabs in hats (task 5.102), one up on something in each large town: cousins of
 * Old Nip, who minds the box far below. Whoever sees one nods to it, and it lifts its hat;
 * from then on it holds it up to them whenever they come by. They are hidden places like
 * any other, so the room pays each of them once, and the quest book lists the set. The
 * page draws them (`apps/client/src/smallPlaces/CrabShow.ts`).
 */
export interface RoofCrab {
  /** The hidden place that it is, saved with the player. Never change one. */
  id: string;
  town: TownId;
  /** Which of the hats it wears, by its place in the model. */
  hat: number;
  /** Where it sits, and the way it looks, in degrees. */
  x: number;
  y: number;
  z: number;
  turn: number;
}

interface Written {
  town: TownId;
  name: string;
  at: { x: number; z: number };
  /** How high the ground is there, and how far over it the crab sits. */
  ground: number;
  up: number;
  turn: number;
  /** How near one stands to nod. */
  reach: number;
  hint: string;
  line: string;
}

const round = (town: TownId) => {
  const place = placeNamed(SEA, town) ?? { x: 0, z: 0 };
  return (x: number, z: number) => ({ x: place.x + x, z: place.z + z });
};

/** In the order of `TOWN_IDS`, which is also the order of their hats in the model. */
const CRABS: readonly Written[] = [
  {
    town: 'lanternquay',
    name: 'Crab in a Straw Hat',
    at: at.woodcutter(),
    ground: LAWN,
    up: 4.28,
    turn: 30,
    reach: 4.4,
    hint: "Somebody sits on the woodcutter's roof, and was not asked.",
    line: 'It lifts its hat, holds it for as long as is polite, and puts it on again.',
  },
  {
    town: 'coral-steps',
    name: 'Crab in a Teacup',
    at: round('coral-steps')(-3, 2.9),
    ground: STEPS.step1,
    up: 2.5,
    turn: 10,
    reach: 3.8,
    hint: 'One cup never went down the stream. It is over a door.',
    line: 'It lifts the cup off its head to you. There is still a little tea in it.',
  },
  {
    town: 'mistmere-fen',
    name: 'Crab in a Lily Pad',
    at: round('mistmere-fen')(9.26, 43.49),
    ground: 0.6,
    up: 4.2,
    turn: 40,
    reach: 5,
    hint: 'High on a roof of reeds lies a leaf that did not grow there.',
    line: 'It lifts one edge of the leaf to you, and a drop runs off.',
  },
  {
    town: 'emberjaw-caldera',
    name: 'Crab in a Thimble',
    at: emberjaw(27.2, 4.2),
    ground: JAW.jaw,
    up: 3.05,
    turn: 45,
    reach: 4.6,
    hint: 'It chose a warm roof on the lip, and dressed for work.',
    line: 'It lifts the thimble with a small clink, and looks round to see if that woke him.',
  },
  {
    town: 'frostspire-reach',
    name: 'Crab in a Bobble Hat',
    at: onReach(97.4, 69.6),
    ground: REACH.shelf,
    up: 1.4,
    turn: 45,
    reach: 2.8,
    hint: 'The dog is out. Somebody minds its house, from the top.',
    line: 'It lifts the hat by the bobble, shivers, and puts it back a good deal faster.',
  },
  {
    town: 'lashings',
    name: 'Crab in a Paper Hat',
    at: inSea(QUAY.at(-7.2, 37.4)),
    ground: LASHINGS.quay,
    up: 2.3,
    turn: 45,
    reach: 3,
    hint: 'There is one captain too many on the quay, over a barrow.',
    line: 'The hat is folded out of a chart. It salutes. You are on the chart, just under the brim.',
  },
  {
    town: 'swelter',
    name: 'Crab with an Umbrella',
    at: onSwelter(1.6, 61.6),
    ground: 1.05,
    up: 3.7,
    turn: 20,
    reach: 5,
    hint: 'The town waits for rain. One roof is ready for it.',
    line: 'It tips the umbrella to you, and holds out a claw for rain. Nothing yet.',
  },
  {
    town: 'stormcrown-isles',
    name: "Crab in a Sou'wester",
    at: onCrown(17, 105.4),
    ground: 1.8,
    up: 3.8,
    turn: 10,
    reach: 5,
    hint: 'By the harbour every hat is tied on. One is over a roof.',
    line: 'It undoes the strap, lifts the hat, and does the strap up again. It takes a while.',
  },
  {
    town: 'sunken-choir',
    name: 'Crab in a Bell',
    at: onSpire(-9.4, -3.2),
    ground: 1.8,
    up: 2.65,
    turn: 28,
    reach: 3.4,
    hint: 'One bell hangs up with the diving suits, and not to ring.',
    line: 'It lifts the bell with great care, so that it does not ring. It rings.',
  },
  {
    town: 'godsdeep',
    name: 'Crab in a Helmet',
    at: onSoundings(-10.4, -16),
    ground: 1.8,
    up: 3,
    turn: 30,
    reach: 4.8,
    hint: 'It waits on the hut at Soundings until it is less deep.',
    line: 'It opens the little window, nods, and shuts it again.',
  },
  {
    town: 'old-daylight',
    name: 'Crab in an Eggshell',
    at: onDaylight(23.8, 67.6),
    ground: 1,
    up: 2.45,
    turn: 10,
    reach: 3.8,
    hint: 'Something hatched on a tent, and it was not what they hoped.',
    line: 'It lifts half an eggshell. Under it is a second, smaller half. It lifts that as well.',
  },
  {
    town: 'the-dangles',
    name: 'Crab in a Top Hat',
    at: onDangles(3.4, 3.6),
    ground: 1,
    up: 1.9,
    turn: 0,
    reach: 2.4,
    hint: 'Read the notice at the landing. Then see who sits on it.',
    line: 'It bows so low that the hat falls off, and it catches it. It has practised.',
  },
];

const idOf = (town: TownId): string => `crab-${town}`;

export const ROOF_CRABS: readonly RoofCrab[] = CRABS.map(({ town, at, ground, up, turn }, hat) => ({
  id: idOf(town),
  town,
  hat,
  ...at,
  y: ground + up,
  turn,
}));

export const CRAB_HIDDEN: readonly HiddenPlace[] = CRABS.map(
  ({ town, name, at, ground, reach, hint, line }) => ({
    id: idOf(town),
    island: town,
    name,
    hint,
    ...at,
    y: ground,
    reach,
    label: 'Nod to the crab',
    lines: [line],
    prize: { coins: 100, xp: 150 },
  }),
);

/** What all twelve bring: these words under one's name, and a crab for the aquarium (`aquarium.ts`). */
export const CRAB_EARN = { by: 'places', ids: CRAB_HIDDEN.map(({ id }) => id) } as const;
export const CRAB_TITLES: readonly Title[] = [
  { id: 'nodding-terms', name: 'On Nodding Terms', earn: CRAB_EARN },
];
