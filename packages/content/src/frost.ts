import type { FrostRules } from './frostTypes.ts';
import { CHUTE } from './places/frostspireReach/arm.ts';
import { LEVEL } from './places/frostspireReach/frame.ts';
import { HAND_AT, LANTERN, SKY_LEVEL, SKY_POOL } from './places/frostspireReach/hand.ts';
import { FROSTSPIRE_REACH } from './places/frostspireReach/index.ts';
import { LAKE, RIBS_AT } from './places/frostspireReach/ribs.ts';
import type { Corner } from './types.ts';

const { sea } = FROSTSPIRE_REACH;
const inSea = ([x, z]: Corner) => ({ x: x + sea.x, z: z + sea.z });
const onLake = (x: number, z: number) => inSea(RIBS_AT(x, z));
const outline = (corners: readonly Corner[]): Corner[] =>
  corners.map(([x, z]) => [x + sea.x, z + sea.z]);

const middle = onLake(0, 0);
const boat = onLake(-17, 9.6);
const goals = [onLake(17.4, 8), onLake(11.4, 14.4)];

/**
 * What Frostspire Reach does. A page may know all of it: it is what one sees,
 * or what somebody there says. The slide and the blizzards follow from the hour
 * alone, so the room and every page have them alike and nothing is sent.
 */
export const FROST: FrostRules = {
  place: sea.id,
  area: FROSTSPIRE_REACH.area,
  lake: {
    habitat: 'rime-lake',
    outline: outline(LAKE),
    ...middle,
    radius: 30,
    y: LEVEL.top + 0.09,
    cell: 0.5,
    rubs: 0.95,
    clear: 190,
    whiteClear: 70,
    avoid: [
      { ...boat, radius: 2.9 },
      // The old climber's rod, which is his to have sawn out.
      { ...onLake(-6.6, -16.6), radius: 2.4 },
      ...goals.map((goal) => ({ ...goal, radius: 1.3 })),
    ],
  },
  hole: {
    ahead: 1.5,
    seconds: 2.2,
    apart: 2.4,
    radius: 0.62,
    fish: 6,
    idle: 200,
    reach: 6.5,
    half: 60,
    none: 'The ice is as thick as an arm is long. Saw a hole in it first.',
  },
  shadows: {
    place: sea.id,
    area: FROSTSPIRE_REACH.area,
    habitat: 'rime-lake',
    within: 21,
    avoid: [],
    kinds: [
      {
        id: 'dart',
        habitat: 'sliver-pane',
        length: 1.1,
        width: 0.7,
        speed: 1.1,
        leg: { least: 2, most: 4 },
        rests: { least: 0.5, most: 2 },
        sees: 3.4,
        half: 100,
        spooked: 0.1,
        wary: 0,
        bolts: 0,
      },
      {
        id: 'leaf',
        habitat: 'broad-pane',
        length: 1.5,
        width: 0.78,
        speed: 0.6,
        leg: { least: 3, most: 7 },
        rests: { least: 1, most: 4 },
        sees: 3.6,
        half: 95,
        spooked: 0.1,
        wary: 0,
        bolts: 0,
      },
      {
        id: 'hulk',
        habitat: 'dark-pane',
        length: 3.4,
        width: 1.1,
        speed: 0.4,
        leg: { least: 5, most: 11 },
        rests: { least: 1, most: 5 },
        sees: 4.2,
        half: 90,
        spooked: 0.1,
        wary: 0,
        bolts: 0,
      },
    ],
    // Nobody on the ice frightens anything under it.
    running: 1000,
    flees: { speed: 3, far: 5 },
  },
  lantern: {
    ...inSea(HAND_AT(7.8, -7.8)),
    reach: 2.4,
    hangs: { ...inSea(LANTERN.at), y: LANTERN.y },
    fills: { least: 140, each: 80, most: 700 },
    burns: 300,
    wait: 0.72,
    pool: 'melted-sky',
    becomes: 'lit-sky',
  },
  sky: { outline: outline(SKY_POOL), y: SKY_LEVEL },
  slide: {
    hours: [5, 11, 17, 23],
    warns: 0.3,
    lasts: 0.8,
    chute: outline(CHUTE),
    foot: { x: sea.x - 37, z: sea.z - 5, reach: 3.4 },
    lies: 3,
  },
  whiteouts: [
    { from: 2, to: 4 },
    { from: 13.5, to: 15.5 },
  ],
  // At the hut on the last shelf of the arm, whose brazier is always warm.
  hatch: { ...inSea([-62.2, -69.4]), reach: 1.8, bobber: 'snow-globe', price: 160_000 },
};
