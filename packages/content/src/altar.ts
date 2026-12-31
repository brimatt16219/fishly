import type { AltarRules, KeyThing, Relic } from './gearTypes.ts';

/** Small old figures of fish, worn smooth. Beside any fish, anywhere, and never in its place. */
export const RELICS: readonly Relic[] = [
  {
    id: 'clay-relic',
    name: 'Clay Relic',
    description: 'A small clay fish with a thumbprint for an eye. It hums after dark.',
    pool: 'plain',
    level: 30,
    drop: { every: 350, level: 20 },
    sold: { price: 2_500, level: 30 },
  },
  {
    id: 'silver-relic',
    name: 'Silver Relic',
    description: 'Cold, and heavier than it looks. The tide turns it to face the sea.',
    pool: 'strong',
    level: 30,
    drop: { every: 2_000, level: 45 },
    sold: { price: 40_000, level: 60 },
  },
  {
    id: 'two-faced-relic',
    name: 'Two-Faced Relic',
    description: 'One side smiles. It gives with that one and takes with the other.',
    pool: 'bargain',
    level: 30,
    drop: { every: 1_200, level: 45 },
  },
  {
    id: 'star-relic',
    name: 'Star Relic',
    description: 'It fell, it sank, and it never quite went out.',
    pool: 'second',
    level: 100,
    drop: { every: 10_000, level: 100 },
  },
  {
    id: 'unwritten-relic',
    name: 'Unwritten Relic',
    description: 'A blank page, folded into a fish. It is waiting for you to begin.',
    pool: 'unwritten',
    level: 120,
    drop: { every: 10_000, level: 120 },
    onlyAtTable: true,
  },
];

/** Bought once from the keeper, and every trip down is paid for. */
export const ALTAR_LANTERN: KeyThing = {
  id: 'snuffless-lantern',
  name: 'Snuffless Lantern',
  description: 'The draught under the shrine has tried for years. It lights every trip down.',
};

/**
 * The altar in the grotto under Tidelight Knoll: under a shrine, a small price for each
 * way down or one for good, and awake only from dusk to dawn.
 */
export const ALTAR: AltarRules = {
  level: 30,
  // Before the arch in the side of the shrine's foot. Its front is the way up to the flame.
  way: { area: 'lanternquay', x: 181.8, z: -285.2, reach: 1.6 },
  awake: { from: 18, to: 5 },
  candle: 100,
  lantern: { id: ALTAR_LANTERN.id, price: 25_000 },
  gift: 'clay-relic',
  grotto: {
    floor: [-6, -7, 6, 5],
    height: 3.6,
    entrance: { x: 0, z: 3.8, facing: Math.PI },
    exitReach: 1.4,
    stone: { x: 0, z: -3.4, reach: 2.2 },
    keeper: {
      person: 'enid',
      x: 3.8,
      z: -0.8,
      turn: -100,
      reach: 2.2,
      greeting: 'Shh. Mind the candles.',
      welcome: [
        'Watch your head. The tide cut this place, and the tide is not tall.',
        'That stone wakes at dusk and sleeps at dawn. Give it a relic and it whispers into the rod you hold.',
        'A rod has room for one whisper. The new one takes the place of the old, and the old does not come back.',
        'Here is a clay one to begin with. After that you fish them up yourself, or buy one from me.',
      ],
      lines: [
        'Clay for plain whispers, silver for strong ones. The two-faced kind always wants something back.',
        'It never says the same thing to you twice until it has said everything. I have counted.',
        'It helps a hand that works the reel. It will not do the work.',
      ],
    },
    furniture: [
      { model: 'altar-stone', x: 0, z: -3.4, foot: [-1.1, -0.7, 1.1, 0.7] },
      { model: 'relic-shelf', x: 4.9, z: -2.6, turn: -90, foot: [-0.9, -0.3, 0.9, 0.3] },
      { model: 'grotto-pool', x: -3.9, z: -2.2, foot: [-1.4, -1.8, 1.4, 1.8] },
      { model: 'grotto-candles', x: -1.9, z: -4.9 },
      { model: 'grotto-candles', x: 2.1, z: -5.1, turn: 140 },
    ],
  },
};
