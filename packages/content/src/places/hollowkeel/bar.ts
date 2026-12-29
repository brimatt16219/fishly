import type { PlacePart } from '../types.ts';
import { BAR_DOOR, JETTIES, jettyLamp, jettyWalk, LEVEL } from './at.ts';
import { BAR_SCENES } from './scenes.ts';
import { boxOf, grown, landOf, placed, type Row } from './shape.ts';

/**
 * Gullwing Bar: a long bar of bare sand, bent like a wing, that shuts the cove off from
 * the sea. On it stands a door without a house. What is behind it is in
 * `insides/tidyFlat.ts`.
 */
const { sand: SAND } = LEVEL;

const LAMPS: readonly Row[] = [
  ...BAR_SCENES.lamps,
  ...placed('bar', [['lantern-post', 1.8, SAND, 0.6]]),
  jettyLamp(JETTIES.bar),
  ['keel-lamp', 71, SAND, 60, 0, 1],
  ['keel-lamp', 25, SAND, 77.4, 180, 0],
];
const THINGS: readonly Row[] = [
  ...BAR_SCENES.things,
  ...placed('bar', [
    ['touch-gull-vane', -9.4, SAND, -2.8, 25],
    ['driftwood', -9.4, SAND, 0.4, 20],
    ['driftwood', 12.6, SAND, 1, -35, 1],
    ['wreck-mast', 7.6, SAND, 3.4, 100, 0, 0.8],
    ['bar-door', BAR_DOOR.x, SAND, BAR_DOOR.z, 0],
    ['shells', -5.4, SAND, -2.6, 0],
    ['shells', 8.2, SAND, -2, 80, 1],
    ['shells', 21.4, SAND, 5, 30],
    ['rock', -13.4, SAND, -1.6, 0, 0],
    ['rock', 17.6, SAND, 1.4, 50, 2],
    // The other foot (`the-other-foot` in quests.ts), as long as the one full of rain on Coral Steps.
    ['giant-footprint', -11, SAND, 2.5, -80, 0, 1.65],
    // Something has been across here, and into the sea again.
    ['dawdler-tracks', 15.6, SAND, -0.4, 8],
    ['gull', -3.2, SAND, 0.4, 30],
    ['gull', -4.4, SAND, 1.6, 110],
    ['gull', 10.2, SAND, -1.6, -60],
    ['gull', 23.6, SAND, 2.6, 170],
    ['gull', -24.6, SAND, 2, 80],
  ]),
  ['wreck-ribs', 82, SAND, 40, 50],
  ['keel-chest', 62.6, SAND, 34.4, 200, 0],
  ['keel-bones', 78, SAND, 62, 10, 0],
];

export const BAR: PlacePart = {
  id: 'bar',
  box: boxOf('bar'),
  shore: [['isle-hollowkeel-bar', 0, 0, 0]],
  walkways: jettyWalk(JETTIES.bar),
  lamps: LAMPS,
  things: [...THINGS, ...grown('bar', [...LAMPS, ...THINGS], { sand: 58, seed: 5137 })],
  afloat: [
    ...BAR_SCENES.afloat,
    ['buoy', 8, 0, 92],
    ['wreck-bow', 88, 0, 82, 38],
    ['rock', 92, -0.3, 74, 0, 3, 1.5],
    ['rock', 13, -0.3, 71, 40, 1, 1.4],
  ],
  land: landOf('bar'),
  waters: [],
  givesWay: true,
};
