import { type CaveId, caveShape } from './insides/gloweringDeep.ts';
import { inRoom } from './insides/index.ts';
import longWayRooms from './insides/longWayInsides.json' with { type: 'json' };
import mineRooms from './insides/ninepennyInsides.json' with { type: 'json' };
import type { LineHook, LineLeg, LineRules } from './lineTypes.ts';
import { onGlowering } from './places/glowering/at.ts';
import { NINEPENNY_AT, NINEPENNY_SHAPE } from './places/ninepennyLine.ts';
import { RAFTS, SIMMERDOWN_AT } from './places/simmerdown/at.ts';
import {
  LEVEL as HEARTH_LEVEL,
  RAFTS as RAFTS_AT,
  THUNDERHEARTH_AT,
} from './places/thunderhearth/at.ts';
import type { Boat, Corner } from './types.ts';

/**
 * What carries players along a way of its own: the cars of the Ninepenny Line and the
 * rafts of the Long Way Down (task 5.17). The outlines come from the same files that
 * Blender reads.
 */
type Spot = { x: number; z: number };
type To = (x: number, z: number) => Spot;
const path = (corners: readonly (readonly number[])[], to: To) =>
  corners.map(([cx = 0, cz = 0]): Corner => {
    const { x, z } = to(cx, cz);
    return [Math.round(x * 100) / 100, Math.round(z * 100) / 100];
  });
const beside =
  (at: Spot): To =>
  (x, z) => ({ x: at.x + x, z: at.z + z });
const within =
  (room: string): To =>
  (x, z) =>
    inRoom(room, x, z);

const body = (
  one: Pick<Boat, 'id' | 'name' | 'description' | 'length' | 'beam' | 'deck'>,
): Boat => ({
  ...one,
  fleet: 'odd',
  level: 1,
  places: 4,
  speed: 0,
  turn: 0,
  gather: 1,
  helm: { x: 0, z: 0 },
  posts: [],
  soldIn: null,
  price: 0,
  earn: { by: 'made' },
});

// ------------------------------------------------------------------ the Ninepenny Line

const mine = beside(NINEPENNY_AT);
/** The rails in the mine lie on its floor. */
const FLOOR_Y = 0.62;
type Level = keyof typeof mineRooms.rooms;
const level = (room: Level, name: string, says: string, next: string): LineLeg => ({
  id: room,
  name,
  says,
  room,
  path: path(mineRooms.rooms[room].ways.path, within(room)),
  y: FLOOR_Y,
  next: [next],
});
const pot = (color: string, leg: string, at: number, spot: Spot, y: number): LineHook => ({
  id: `${color}-pot`,
  name: `the ${color} pot`,
  leg,
  at,
  ...spot,
  y,
});

export const NINEPENNY_LINE: LineRules = {
  id: 'ninepenny-line',
  name: 'The Ninepenny Line',
  place: 'ninepenny-line',
  area: 'midway-isles',
  cars: 4,
  body: body({
    id: 'mine-car',
    name: 'A Ninepenny car',
    description: 'A bench, a brake and a lamp.',
    length: 3.4,
    beam: 1.8,
    deck: [[-0.75, -1.5, 0.75, 1.5, 0.5]],
  }),
  speed: 1.6,
  waits: 9,
  gap: 5,
  board: { ...mine(0, 14.4), reach: 2.6 },
  off: mine(2.4, 15.2),
  arrives: [mine(2.4, 15.2), mine(3.6, 15.6), mine(-2.4, 15.2), mine(-3.6, 15.6)],
  legs: [
    {
      id: 'trestle-out',
      path: path(NINEPENNY_SHAPE.out, mine),
      y: NINEPENNY_SHAPE.y,
      next: ['mine-blue'],
    },
    level('mine-blue', 'The Blue Level', 'Skies were dug here, and one admiral.', 'mine-yellow'),
    level('mine-yellow', 'The Yellow Level', 'Mostly suns. Some custard.', 'mine-red'),
    level(
      'mine-red',
      'The Red Level',
      'Pillar boxes, noses, and the end of the seam.',
      'trestle-back',
    ),
    {
      id: 'trestle-back',
      path: path(NINEPENNY_SHAPE.back, mine),
      y: NINEPENNY_SHAPE.y,
      next: [],
    },
  ],
  brake: 60,
  hooks: [
    pot('blue', 'mine-blue', 25, inRoom('mine-blue', 5, 8), 2.78),
    pot('yellow', 'mine-yellow', 20, inRoom('mine-yellow', 0, -10.8), 2.78),
    pot('red', 'mine-red', 31, inRoom('mine-red', 9.4, 4.2), 2.78),
    pot('white', 'trestle-back', 13.9, mine(13.4, 1.6), 2.28),
  ],
  snatch: 1.9,
  words: {
    board: 'Get into the car',
    aboard: 'Nine pence, painted over: free. It leaves in a moment.',
    goes: 'Cast whenever there is water. The brake is yours, for a minute at a time.',
    off: 'Walk back',
    left: 'You walk back along the sleepers. It is shorter than it felt.',
    arrives: 'Round again, and back. The car would like another go.',
    ends: 'The water ends here, and your line comes in.',
    fish: 'A fish! The car holds still by itself.',
    behind: 'There is a car ahead.',
    none: 'All four cars are out. One is back in a minute or so.',
  },
};

// ------------------------------------------------------------------ the Long Way Down

const isle = beside(SIMMERDOWN_AT);
type RiverRoom = keyof typeof longWayRooms.rooms;
type RiverWay = 'path' | 'left' | 'right';
const river = (
  id: string,
  room: RiverRoom,
  next: readonly string[],
  way: RiverWay = 'path',
): LineLeg => {
  const ways: Partial<Record<RiverWay, number[][]>> = longWayRooms.rooms[room].ways;
  return { id, room, path: path(ways[way] ?? [], within(room)), y: 0, next };
};

export const LONG_WAY_DOWN: LineRules = {
  id: 'long-way-down',
  name: 'The Long Way Down',
  place: 'long-way-down',
  area: 'near-isles',
  cars: 5,
  body: body({
    id: 'log-raft',
    name: 'A Long Way raft',
    description: 'Seven logs, two ropes and a pot plant.',
    length: 4,
    beam: 3.2,
    deck: [[-1.45, -1.85, 1.45, 1.85, 0.36]],
  }),
  speed: 1.25,
  waits: 9,
  gap: 6,
  board: { ...isle(RAFTS.board.x, RAFTS.board.z), reach: 2.8 },
  off: isle(-0.8, -3.6),
  arrives: [isle(77, 13.6), isle(76.6, 12.2), isle(76.6, 15), isle(76, 10.8)],
  legs: [
    {
      id: 'spring',
      path: path(RAFTS.start, isle),
      y: RAFTS.y,
      next: ['trickle'],
    },
    {
      ...river('trickle', 'river-trickle', ['to-reeds', 'to-chatter']),
      name: 'The Trickle',
      says: 'It is only a stream. One could step over it, in a hurry.',
      sides: ['the Reeds', 'the Chatter'],
    },
    river('to-reeds', 'river-trickle', ['reeds'], 'left'),
    river('to-chatter', 'river-trickle', ['chatter'], 'right'),
    {
      ...river('reeds', 'river-reeds', ['broad']),
      name: 'The Idle Reeds',
      says: 'Nothing here is going anywhere, and it takes its time over it.',
    },
    {
      ...river('chatter', 'river-chatter', ['broad']),
      name: 'The Chatter',
      says: 'The stones all talk at once. None of them lets another finish.',
    },
    {
      ...river('broad', 'river-broad', ['to-dark', 'to-meadow']),
      name: 'The Broad',
      says: 'There was a mill once. Its wheel still turns, out of politeness.',
      sides: ['the Dark', 'the Meadow'],
    },
    river('to-dark', 'river-broad', ['dark'], 'left'),
    river('to-meadow', 'river-broad', ['meadow'], 'right'),
    {
      ...river('dark', 'river-dark', ['mouth']),
      name: 'The Short Dark',
      says: 'Under a hill. Something in here asks who goes.',
    },
    {
      ...river('meadow', 'river-meadow', ['mouth']),
      name: 'The Long Meadow',
      says: 'Buttercups up to the elbow, on both sides, and nobody to mow them.',
    },
    {
      ...river('mouth', 'river-mouth', ['out']),
      name: 'The Brackish',
      says: 'Gulls. Put a finger in: it tastes of what comes next.',
    },
    { id: 'out', path: path(RAFTS.end, isle), y: 0, next: [] },
  ],
  leans: 16,
  chase: {
    weathers: ['rain', 'storm'],
    after: 6,
    from: { leg: 'trickle', s: 1 },
    to: 'out',
    speed: 4.6,
    every: 10.5,
    first: 10,
    last: 10,
    lead: 16,
    most: 21,
    closes: 0.9,
    pushes: { leg: 'mouth', closes: 1.2 },
    gains: 3.8,
    loses: 2,
    pays: { first: 10, again: 1.5 },
    words: {
      quiet: 'Take a quiet one',
      high: 'The river is high. Something old is awake in it.',
      comes: 'Something comes round the bend behind!',
      how: 'Lean with A and D: go where the small fish go!',
      howTouch: 'Lean left or right: go where the small fish go!',
      first: 'First at the sea! He pretends that he was only out for a swim.',
      passed: 'He goes by, and tips his fin. You are only wet.',
      line: 'Hold on to the pot plant. There is no time for a line.',
    },
  },
  hooks: [],
  snatch: 0,
  words: {
    board: 'Step onto the raft',
    aboard: 'It sits lower than it did. It leaves in a moment.',
    goes: 'The river does the rest. Cast whenever you like.',
    off: 'Wade ashore',
    left: 'You wade ashore. It is uphill all the way back to the spring.',
    arrives: 'And that is the sea. The river stops in the middle of a word.',
    ends: 'The river goes round a bend, and your line comes in.',
    fish: 'A fish! The raft turns in an eddy and waits.',
    behind: 'There is a raft ahead, in no hurry.',
    none: 'All five rafts are on the river. Somebody will bring one up.',
  },
};

// ------------------------------------------------------------------ the Pumice Run

const hearth = beside(THUNDERHEARTH_AT);
export const PUMICE_RUN: LineRules = {
  id: 'pumice-run',
  name: 'The Pumice Run',
  place: 'thunderhearth',
  area: 'ember-isles',
  cars: 4,
  body: body({
    id: 'pumice-raft',
    name: 'A pumice raft',
    description: 'A stone that floats, with a rail on it for those who doubt that.',
    length: 4.4,
    beam: 3.4,
    deck: [[-1.3, -1.7, 1.3, 1.7, 0.5]],
  }),
  speed: 1,
  waits: 8,
  gap: 7,
  board: { ...hearth(RAFTS_AT.board.x, RAFTS_AT.board.z), reach: 2.6 },
  off: hearth(RAFTS_AT.board.x + 0.6, RAFTS_AT.board.z),
  arrives: RAFTS_AT.arrives.map(({ x, z }) => hearth(x, z)),
  legs: [
    { id: 'fire', path: path(RAFTS_AT.fire, hearth), y: HEARTH_LEVEL.lava, next: ['surf'] },
    {
      id: 'surf',
      name: 'The Hiss',
      says: 'The sea has a word for what happens here, and says it all day.',
      path: path(RAFTS_AT.surf, hearth),
      y: 0.05,
      next: [],
    },
  ],
  hooks: [],
  snatch: 0,
  words: {
    board: 'Step onto the stone',
    aboard: 'It gives a little, and floats. It leaves in a moment.',
    goes: 'Down the river of fire. Keep your sleeves in. The stone knows the way.',
    off: 'Step back onto the bank',
    left: 'You step across, and only one of your soles smokes.',
    arrives: 'And that is the sea. The stone is cold by now, and rather proud.',
    ends: 'The fire ends here, and your line comes in.',
    fish: 'A fish! The stone stops in the current, and lets you.',
    behind: 'There is a stone ahead. It is in no hurry, it is a stone.',
    none: 'All four stones are out. They come back by themselves. Nobody has asked how.',
  },
};

// ------------------------------------------------------------------ under Glowering

/** Four spots about one, for as many as go at once. */
const fourAbout = (room: CaveId, x: number, z: number, along: 'x' | 'z' = 'x'): Spot[] =>
  [0, 1.1, -1.1, 2.2].map((by) =>
    within(room)(along === 'x' ? x + by : x, along === 'z' ? z + by : z),
  );
const railOf = (id: string, room: CaveId, rail: string, next: readonly string[]): LineLeg => ({
  id,
  room,
  path: path(caveShape(room).rails?.[rail] ?? [], within(room)),
  y: 0,
  next,
});
const streamOf = (id: string, room: CaveId, next: readonly string[]): LineLeg => ({
  id,
  room,
  path: path(caveShape(room).raft ?? [], within(room)),
  y: -0.3,
  next,
});

/** Round from the Points by the Parlour and home, with two forks. Only both thrown lead to the Siding. */
export const GLOW_CART: LineRules = {
  id: 'glow-cart',
  name: 'The Points Cart',
  place: 'glowering',
  area: 'far-isles',
  cars: 4,
  body: body({
    id: 'glow-cart',
    name: 'A cart of the Points',
    description: 'Dented on every side but one. Nobody will say which side is next.',
    length: 3,
    beam: 1.7,
    deck: [[-0.7, -1.3, 0.7, 1.3, 0.5]],
  }),
  speed: 3.4,
  waits: 6,
  gap: 6,
  board: { ...within('glow-points')(-9, 11), reach: 2.6 },
  off: within('glow-points')(-9, 12.6),
  out: onGlowering(-22, 19),
  arrives: fourAbout('glow-points', -9, 12.6),
  legs: [
    {
      ...railOf('points-yard', 'glow-points', 'yard', ['points-out', 'points-old']),
      sides: ['the Parlour', 'the old rails'],
    },
    railOf('points-out', 'glow-points', 'out', ['parlour-path']),
    {
      ...railOf('parlour-path', 'glow-parlour', 'path', ['points-back']),
      name: 'The Damp Parlour',
      says: 'Mushrooms on both sides, as high as houses. Keep your hat in.',
      off: within('glow-parlour')(8, 14.4),
    },
    railOf('points-back', 'glow-points', 'back', ['points-in']),
    {
      ...railOf('points-old', 'glow-points', 'old', ['points-home', 'points-hole']),
      sides: ['home', 'the hole'],
    },
    railOf('points-home', 'glow-points', 'home', ['points-in']),
    railOf('points-hole', 'glow-points', 'hole', ['siding-path']),
    {
      ...railOf('siding-path', 'glow-siding', 'path', []),
      name: 'The Wrong Siding',
      says: 'The rails end here. They had their reasons.',
      off: within('glow-siding')(6, 8),
      arrives: fourAbout('glow-siding', 6, 8, 'z'),
      ends: 'It stops against something soft. This is not on the map of the cart.',
    },
    railOf('points-in', 'glow-points', 'in', []),
  ],
  leans: 15,
  hooks: [],
  snatch: 0,
  words: {
    board: 'Get into the cart',
    aboard: 'It creaks, and means it kindly. It leaves in a moment.',
    goes: 'Off it goes. Throw the points before you come to them.',
    off: 'Climb out',
    left: 'You climb out, and the cart goes home without you. It knows the way.',
    arrives: 'Round once, and back at the yard.',
    ends: 'The rails go into the rock here, and your line comes in.',
    fish: 'A fish! The cart waits. It has seen odder things.',
    behind: 'There is a cart ahead. It was here first.',
    none: 'All four carts are out. One will roll in shortly.',
  },
};

/** From the Shallows through the Dark Reach, where nobody can walk, to the Beams. */
export const GLOW_RAFT: LineRules = {
  id: 'glow-raft',
  name: 'The Dark Reach',
  place: 'glowering',
  area: 'far-isles',
  cars: 4,
  body: body({
    id: 'glow-raft',
    name: 'A raft of the Reach',
    description: 'Six planks and one crystal, which does its best.',
    length: 4.2,
    beam: 3.2,
    deck: [[-1.3, -1.7, 1.3, 1.7, 0.5]],
  }),
  speed: 1.5,
  waits: 8,
  gap: 7,
  board: { ...within('glow-shallows')(26.4, 17), reach: 2.8 },
  off: within('glow-shallows')(26.4, 18),
  out: onGlowering(8, -11.6),
  arrives: fourAbout('glow-beams', 26, 17.4, 'z'),
  legs: [
    streamOf('lit-out', 'glow-shallows', ['dark-reach']),
    {
      ...streamOf('dark-reach', 'glow-reach', ['beams-in']),
      name: 'The Dark Reach',
      says: 'Those are not stars. Do not tell them, they have been practising.',
    },
    { ...streamOf('beams-in', 'glow-beams', []), off: within('glow-beams')(26, 17.4) },
  ],
  hooks: [],
  snatch: 0,
  words: {
    board: 'Step onto the raft',
    aboard: 'It dips, and stays up. It leaves in a moment.',
    goes: 'The water takes it from here. Cast whenever you like.',
    off: 'Go back',
    left: 'You wade back along the wall, to where there is light.',
    arrives: 'Cold light, and beams as thick as houses. Mind the step.',
    ends: 'The rock comes down low, and your line comes in.',
    fish: 'A fish! The raft turns once, and waits.',
    behind: 'There is a raft ahead. One can just see its crystal.',
    none: 'All four rafts are out in the dark. One will come back up.',
  },
};

export const LINES: readonly LineRules[] = [
  NINEPENNY_LINE,
  LONG_WAY_DOWN,
  PUMICE_RUN,
  GLOW_CART,
  GLOW_RAFT,
];
