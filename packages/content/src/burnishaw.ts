import type { HarbourLift, HarbourRules, HarbourSpot, HarbourStop } from './harbourTypes.ts';
import { LEVEL, onBurnishaw, SPOTS } from './places/burnishaw/at.ts';
import {
  COURTESY,
  GREAT_LIFT,
  OFF_RAILS,
  SHAPE,
  STOPS,
  type StopId,
} from './places/burnishaw/shape.ts';
import type { Boat, Corner } from './types.ts';

/**
 * What moves in Burnishaw (task 5.138), in the sea's metres and in seconds. Everything is timed to
 * everything else: two trains go round in `ROUND`, so one stands at each stop every seventy
 * seconds, and the lift of that stop has come up five seconds before it does.
 */
const ROUND = 140;
const LIFT_ROUND = ROUND / 4;

const body = (
  one: Pick<Boat, 'id' | 'name' | 'description' | 'length' | 'beam' | 'deck'>,
): Boat => ({
  ...one,
  fleet: 'odd',
  level: 1,
  places: 8,
  speed: 0,
  turn: 0,
  gather: 1,
  helm: { x: 0, z: 0 },
  posts: [],
  soldIn: null,
  price: 0,
  earn: { by: 'made' },
});

const NAMES: Readonly<Record<StopId, string>> = {
  up: 'the Upstairs',
  line: 'the Ninepenny Line',
  pint: 'Brass Row',
  south: 'the Landing',
  half: 'the Long Quay',
};
/** The order that a train comes to them in, and seconds after the first at which it does (`harbour.test.ts` holds them). */
const ORDER = { up: 0, line: 24.8, pint: 45.4, south: 82.3, half: 106 } as const;

const beside = (id: StopId, far: number, along = 0): HarbourSpot => {
  const stop = STOPS.find((one) => one.id === id);
  if (!stop) throw new Error(`No stop ${id}`);
  const [ox, oz] = stop.out;
  return onBurnishaw(stop.x + ox * far - oz * along, stop.z + oz * far + ox * along);
};
const stop = (id: StopId): HarbourStop => ({
  id,
  name: NAMES[id],
  ...beside(id, 0),
  platform: beside(id, id === 'up' ? 3.6 : 2.5, 2.4),
});
/** A lift has come up five seconds before a train stands at its stop. */
const aheadOf = (id: StopId): number => 5 + LIFT_ROUND / 2 - ORDER[id];
const lift = (id: StopId): HarbourLift => ({
  id,
  name: `the lift to ${NAMES[id]}`,
  ...beside(id, OFF_RAILS.lift),
  low: beside(id, OFF_RAILS.lift + 2.6),
  high: beside(id, OFF_RAILS.platform - 0.2),
  // Its gates look to the platform and to the quay.
  facing: STOPS.some((one) => one.id === id && one.out[0] !== 0) ? Math.PI / 2 : 0,
  ahead: aheadOf(id),
});
const [liftX, liftZ] = GREAT_LIFT;

const { reach, berth, cradle } = SHAPE.crane;
const turnTo = ([x = 0, z = 0]: readonly number[]): number =>
  Math.round((Math.atan2(x - SPOTS.crane.x, z - SPOTS.crane.z) * 180) / Math.PI);

export const HARBOUR: HarbourRules = {
  place: 'burnishaw',
  area: 'midway-isles',
  train: {
    rails: SHAPE.rails.map(([x = 0, z = 0]): Corner => {
      const at = onBurnishaw(x, z);
      return [at.x, at.z];
    }),
    y: LEVEL.up,
    stops: (Object.keys(ORDER) as StopId[]).map(stop),
    trains: 2,
    carriages: 2,
    coupled: 4.9,
    round: ROUND,
    speed: 7,
    gathers: 1.4,
    reach: 5.4,
    body: body({
      id: 'ninepenny-carriage',
      name: 'A carriage of the Ninepenny Line',
      description: 'Two benches, a brass rail, and the whole harbour under it.',
      length: 4.6,
      beam: 2,
      deck: [[-0.8, -2.1, 0.8, 2.1, 0.96]],
    }),
  },
  lifts: {
    low: LEVEL.quay,
    high: LEVEL.up,
    stands: 9.5,
    travels: 8,
    reach: 2.2,
    body: body({
      id: 'steam-lift',
      name: 'A steam lift',
      description: 'A red floor, a brass rail and a sigh of steam.',
      length: 2.2,
      beam: 2.2,
      deck: [[-0.85, -0.85, 0.85, 0.85, 0.04]],
    }),
    each: [
      lift('south'),
      lift('half'),
      lift('line'),
      lift('pint'),
      {
        id: 'great',
        name: 'the lift to the Upstairs',
        ...onBurnishaw(liftX, liftZ),
        low: onBurnishaw(liftX, liftZ + 3.6),
        high: onBurnishaw(liftX, liftZ - 3.2),
        facing: 0,
        ahead: aheadOf('up'),
      },
    ],
  },
  crane: {
    ...onBurnishaw(SPOTS.crane.x, SPOTS.crane.z),
    reach,
    beam: LEVEL.quay + 38.6,
    berth: turnTo(berth),
    cradle: turnTo(cradle),
    lies: [90, 180],
    floats: 0,
    stood: 2.9,
    swung: 15,
    round: ROUND * 2,
  },
  bridge: {
    ...onBurnishaw(COURTESY.x, COURTESY.z),
    long: COURTESY.long,
    half: COURTESY.half,
    model: 'burn-courtesy',
    way: 'the-courtesy',
    hears: { along: 34, aside: 13 },
    rings: 5,
    moves: 4,
    stays: 10,
    waits: 25,
    ends: [onBurnishaw(COURTESY.x - 10.4, COURTESY.z), onBurnishaw(COURTESY.x + 10.4, COURTESY.z)],
  },
  awake: 240,
  machines: [
    {
      id: 'lamps',
      name: 'The great lever',
      label: 'Pull the great lever',
      ...onBurnishaw(-31.4, -5),
      wakes: 'Somewhere a wheel begins to turn, and every lamp in the harbour takes a breath.',
      awake: 'The lamps are awake already. They look pleased about it.',
      sleeps: 'The great lamps go down, one after another, like people after a concert.',
      reach: 2.4,
    },
    {
      id: 'fountains',
      name: 'The fountain valve',
      label: 'Turn the brass wheel',
      ...onBurnishaw(-48.6, -30.6),
      wakes: 'The pipes clear their throats. Then every fountain in the harbour stands up.',
      awake: 'The fountains are up already, and rather high.',
      sleeps: 'The fountains sit down again.',
      reach: 2.4,
    },
    {
      id: 'outflow',
      name: 'The warm valve',
      label: 'Open the warm valve',
      ...onBurnishaw(55.4, 57),
      wakes: 'Warm water comes out under the quay, and with it whatever has been waiting for that.',
      awake: 'It is running already. The quay is warm to sit on.',
      sleeps: 'The warm water stops. The last of it goes out in a ring of steam.',
      reach: 2.4,
    },
  ],
  airships: [
    { ...onBurnishaw(0, 8), wide: 78, deep: 62, y: 27, round: 260, from: 0 },
    { ...onBurnishaw(-24, -30), wide: 70, deep: 74, y: 33, round: -310, from: 0.35 },
    { ...onBurnishaw(34, 34), wide: 66, deep: 70, y: 30, round: 350, from: 0.7 },
  ],
  drops: 150,
};
