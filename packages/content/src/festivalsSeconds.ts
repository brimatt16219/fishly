import { block, LINES } from './festivalDress.ts';
import type { Festival, PassDeed } from './festivalTypes.ts';
import { at } from './maps/quayPlaces.ts';
import { DECK, LAWN, placements, type Row } from './maps/rows.ts';

/**
 * Seconds (task 5.124.2): the long supper of late November, at one table that begins in
 * the harbour lane and goes round the corner, with an empty chair beside every full one.
 * What no other festival has: the salt, which goes to each of six guests who are not
 * speaking, by way of whoever is not sitting down. The models are in
 * `tools/models/festival_supper.py`.
 */

const STALL = at.beach(-17.4, -40.7);
const PIE = at.beach(20.6, -40.2);

/** The parts of the table: down the east side of the lane, away from the doors, then along the lawn above the beach, with room to walk between them. */
const LANE = [-22.6, -27.2] as const;
const LANE_X = 22.6;
const LAWN_PARTS = [8.4, 3.6, -3.2, -8, -12.8, -17.6] as const;
const LAWN_Z = at.beach(0, -43.7).z;
/** From the middle of the table to a chair, and along it to the nearest and to the farthest. */
const SEAT = 0.82;
const NEAR = 0.44;
const FAR = 1.3;

const SALT: PassDeed = {
  kind: 'pass',
  name: 'Pass the Salt',
  goal: 'Take the salt round six silent guests',
  reach: 2.7,
  take: 'Take the salt',
  give: 'Pass the salt',
  model: 'seconds-salt',
  bait: { id: 'shore-shrimp', count: 12 },
  seats: [
    {
      id: 'diver',
      who: 'The diver from Coral Steps, at the top of the lane',
      x: LANE_X - SEAT,
      z: LANE[0] - NEAR,
      says: 'Salt? For the stoker, first table by the beach. Do not say that I am well.',
    },
    {
      id: 'stoker',
      who: 'The stoker from Emberjaw, at the first table by the beach',
      x: LAWN_PARTS[0] - NEAR,
      z: LAWN_Z - SEAT,
      says: 'Hm. To the reed-cutter, back up the lane. No message. That is the message.',
    },
    {
      id: 'reed-cutter',
      who: 'The reed-cutter from the Fen, at the lower end of the lane',
      x: LANE_X - SEAT,
      z: LANE[1] - NEAR,
      says: 'I wanted an apology. To the ice-fisher, fifth table along the beach.',
    },
    {
      id: 'ice-fisher',
      who: 'The ice-fisher from Frostspire, at the fifth table by the beach',
      x: LAWN_PARTS[4] + FAR,
      z: LAWN_Z - SEAT,
      says: 'For the storm-watcher, two tables back. Put it down loudly.',
    },
    {
      id: 'storm-watcher',
      who: 'The storm-watcher from Stormcrown, at the third table by the beach',
      x: LAWN_PARTS[2] - NEAR,
      z: LAWN_Z - SEAT,
      says: 'Eleven years, and now salt. To the tailor, at the very end. Say nothing, nicely.',
    },
    {
      id: 'tailor',
      who: 'The tailor from Overlock, at the very end',
      x: LAWN_PARTS[5] - NEAR,
      z: LAWN_Z - SEAT,
      says: 'I never asked for the salt. I asked for the sauce. Eleven years ago.',
    },
  ],
};
/** Which version of the guest sits where, in the order of the seats. */
const GUESTS = [0, 2, 1, 3, 4, 5] as const;

const MAPLES: readonly (readonly [x: number, z: number, version: number])[] = [
  [20.6, -33, 0],
  [11.6, -36.2, 1],
  [-20.4, -42.2, 0],
  [-12.6, -36.9, 1],
  [0.6, -42.6, 0],
];

const DRESS = placements([
  ...LANE.map((z, i): Row => ['seconds-table', LANE_X, LAWN, z, 90, i]),
  ...LAWN_PARTS.map((x, i): Row => ['seconds-table', x, LAWN, LAWN_Z, 0, (i + 2) % 3]),
  ...LANE.flatMap((z): Row[] => [
    ['seconds-chairs', LANE_X, LAWN, z, 90, 0],
    ['seconds-chairs', LANE_X, LAWN, z, 270, 1],
  ]),
  ...LAWN_PARTS.flatMap((x, i): Row[] => [
    ['seconds-chairs', x, LAWN, LAWN_Z, 0, i % 2],
    ['seconds-chairs', x, LAWN, LAWN_Z, 180, (i + 1) % 2],
  ]),
  // On the chairs on the far side, so that whoever looks from the town sees their faces.
  ...SALT.seats.map(
    ({ x, z }, i): Row => ['seconds-guest', x, LAWN, z, x > 15 ? 90 : 0, GUESTS[i]],
  ),
  // Over the town, without those that would stand on the table, and with some across it.
  ...LINES.filter(([, , z]) => z > -38).map((line): Row => ['seconds-line', ...line]),
  ['seconds-line', -5.6, LAWN, LAWN_Z, 90],
  ['seconds-line', -10.4, LAWN, LAWN_Z, 90],
  ['seconds-line', -15.2, LAWN, LAWN_Z, 90],
  ...MAPLES.map(([x, z, version]): Row => ['seconds-maple', x, LAWN, z, 0, version]),
  ['seconds-stall', STALL.x, LAWN, STALL.z, 0],
  ['seconds-cook', STALL.x + 1.55, LAWN, STALL.z + 0.1, -10],
  ['seconds-leaves', 3.4, LAWN, 25.4, 0, 0],
  ['seconds-leaves', -5.6, LAWN, 23, 30, 2],
  ['seconds-leaves', 3.8, LAWN, 6.8, 60, 1],
  ['seconds-leaves', 12.4, LAWN, 3.4, 0, 1],
  ['seconds-leaves', 6.6, LAWN, -22.8, 90, 1],
  ['seconds-leaves', 22.6, LAWN, -9.6, 0, 2],
  ['seconds-leaves', 26, LAWN, -28.8, 45, 0],
  ['seconds-leaves', 21.6, LAWN, -37.4, 70, 0],
  ['seconds-leaves', -6.4, LAWN, -33.6, 0, 1],
  ['seconds-leaves', at.pier(-1.8, 0.6).x, DECK, at.pier(-1.8, 0.6).z, 0, 2],
]);

export const SECONDS: Festival = {
  id: 'seconds',
  name: 'Seconds',
  line: 'The table is a hundred metres long. The lane is not. It goes round the corner.',
  from: { month: 11, day: 14 },
  to: { month: 11, day: 29 },
  soon: { days: 7, line: 'Somebody is carrying chairs down the harbour lane, two at a time.' },
  over: 'The table is cleared. One chair is left over, and nobody asks whose.',
  where: 'from the harbour lane to the beach',
  go: 'Follow the table down the harbour lane',
  air: 'autumn',
  pack: 'festival-seconds',
  dress: DRESS,
  walls: [
    ...LANE.map((z) => block(LANE_X, z, 2, 3.5)),
    ...LAWN_PARTS.map((x) => block(x, LAWN_Z, 3.5, 2)),
    block(STALL.x + 0.4, STALL.z, 3, 0.95),
    block(PIE.x, PIE.z, 2.7, 2.7),
    ...MAPLES.map(([x, z]) => block(x, z, 0.9, 0.9)),
  ],
  area: 'lanternquay',
  fish: [
    { fish: 'offered-again', habitats: ['shallows', 'harbour'] },
    { fish: 'gravy-goby', habitats: ['shallows', 'rocks'] },
    { fish: 'crusted-turbot', habitats: ['shallows', 'harbour'] },
    { fish: 'reach-across-eel', habitats: ['shallows', 'rocks'] },
    { fish: 'late-guest', habitats: ['shallows', 'harbour', 'rocks'] },
  ],
  stall: {
    name: 'The Sideboard',
    at: 'The sideboard on the south lawn of Lanternquay',
    keeper: 'The cook',
    says: [
      'There are seconds. There are thirds. There is no way out.',
      'You look thin. Everybody looks thin. Sit down.',
      'One empty chair for each guest. For elbows, and for whoever is late.',
      'I was asked for something light. I have stood a candle on it.',
    ],
    ...STALL,
    reach: 2.6,
    wares: [
      { kind: 'bobber', id: 'last-sprout', price: 1_200 },
      {
        kind: 'decor',
        id: 'table-for-one',
        price: 2_400,
        says: 'Laid for one fish. The other chair is for whoever is late.',
      },
      {
        kind: 'look',
        id: 'gravyboat',
        price: 3_000,
        says: 'It sails well enough. It pours when one bows.',
      },
    ],
  },
  together: {
    name: 'The Deep Dish',
    goal: 'Land fish here for the pie',
    load: 'Filling for the pie',
    give: 'Put it in the pie',
    empty: 'You have no filling for the pie. Land a fish here first.',
    done: 'The Deep Dish is served. Nobody has found the bottom of it.',
    ...PIE,
    reach: 3.6,
    model: 'long-pie',
    stages: 6,
    needs: { least: 10, each: 6, most: 60 },
    carries: 6,
    stands: 240,
    thanks: { bait: { id: 'shore-shrimp', count: 12 } },
    steps: [
      { day: 2, kind: 'decor', id: 'small-pie' },
      { day: 4, kind: 'bobber', id: 'dropped-fork' },
      { day: 6, kind: 'look', id: 'sparechair' },
    ],
  },
  deed: SALT,
};
