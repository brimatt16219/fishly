import {
  DOME_ROOM,
  LIBRARY,
  SCRIPTORIUM,
  STAIRWELL,
  STILLROOM,
  SWINGS,
  swingWay,
} from './insides/duskquillInsides.ts';
import type { WorksRules } from './longwhile.ts';
import type { SchoolRules } from './schoolTypes.ts';

/**
 * What the castle school of Duskquill does by itself (task 5.143): the two flights of its Stairwell
 * swing from one landing to another and back. Seconds are real ones. The rules are in
 * `packages/shared/src/duskquill.ts`.
 */
export interface SwingLie {
  id: string;
  /** The way of the map that is open while it lies so. */
  way: string;
  /** Its head, round the middle of the room, and the way it goes down, in degrees. */
  head: { x: number; y: number; z: number; turn: number };
}
export interface SwingFlight {
  id: string;
  long: number;
  /** Half its width, up to the rails. */
  half: number;
  /** Which end of it stays where it is, on the pillar. */
  hangs: 'head' | 'foot';
  /** Seconds that it lies still at least, before it goes over to the other landing. */
  rests: number;
  lies: readonly [SwingLie, SwingLie];
}
export interface MovingStairsRules {
  room: string;
  /** Seconds that a flight is on its way. */
  goes: number;
  flights: readonly SwingFlight[];
}
export interface DuskquillRules {
  stairs: MovingStairsRules;
  school: SchoolRules;
  /** The great book that goes up and down between the floors of the Library. */
  book: WorksRules;
}

/** The tale of the new student, whose steps open the lessons one after another. */
export const DUSKQUILL_TALE = 'a-place-is-kept';

const flightOf = (
  id: keyof typeof SWINGS,
  hangs: SwingFlight['hangs'],
  rests: number,
): SwingFlight => {
  const { long, lies } = SWINGS[id];
  const [one, other] = Object.entries(lies).map(
    ([lie, { head }]): SwingLie => ({ id: lie, way: swingWay(id, lie), head }),
  );
  if (!one || !other) throw new Error(`${id} has to lie two ways.`);
  return { id, long, half: 1.2, hangs, rests, lies: [one, other] };
};

const BOOK: WorksRules = {
  room: LIBRARY,
  stands: 7,
  travels: 8,
  reach: 1.7,
  body: {
    id: 'riding-book',
    name: 'Riding Book',
    description: 'An atlas, open in the middle. It has read about flying.',
    fleet: 'odd',
    level: 1,
    places: 4,
    length: 2.6,
    beam: 2.6,
    deck: [[-1.1, -1, 1.1, 1, 0]],
    speed: 0,
    turn: 0,
    gather: 1,
    helm: { x: 0, z: 0 },
    posts: [],
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
  },
  cogs: [],
  platforms: [
    {
      id: 'ridingbook',
      low: { x: -7, y: 1.24, z: 1.8 },
      high: { x: -14.1, y: 9.5, z: -1 },
      from: { x: -7, z: -0.8 },
      to: { x: -17, z: -1 },
      ahead: 0,
    },
  ],
};

const taught = (from: number) => ({ quest: { id: DUSKQUILL_TALE, from } });

const SCHOOL: SchoolRules = {
  lessons: [
    {
      id: 'signs',
      name: 'Enchanting',
      words: 'Look at the sign. Then draw it from memory, point by point, the way it was drawn.',
      person: 'philippa-quire',
      at: { room: SCRIPTORIUM, x: 5, z: -3.4, reach: 1.7 },
      needs: taught(2),
      rounds: 3,
      misses: 3,
    },
    {
      id: 'kettle',
      name: 'Potions',
      words:
        'Hold it on the fire, and let go before it is right. It goes on for a moment by itself.',
      person: 'bartholomew-scald',
      at: { room: STILLROOM, x: 0, z: -3.4, reach: 1.7 },
      needs: taught(3),
      rounds: 3,
      misses: 3,
    },
    {
      id: 'stars',
      name: 'Stars',
      words: 'Find the picture among the stars and join it up. It may well stand on its head.',
      person: 'selina-almagest',
      at: { room: DOME_ROOM, x: 7.4, z: 4, reach: 1.7 },
      needs: taught(4),
      rounds: 3,
      misses: 3,
    },
    {
      id: 'unwritten',
      name: 'Higher Enchanting',
      words: 'Look at the sign. Then draw it backwards, from its end to its beginning.',
      person: 'philippa-quire',
      at: { room: SCRIPTORIUM, x: 5.6, z: 3.6, reach: 1.5 },
      needs: { level: 120, quest: { id: DUSKQUILL_TALE } },
      rounds: 4,
      misses: 3,
    },
  ],
  signs: { points: [4, 5, 6], shows: 0.75 },
  unwritten: { points: [4, 5, 6, 7], shows: 0.65 },
  kettle: {
    pours: [
      { band: [0.56, 0.74], rate: 0.16, quickens: 0.03, coasts: 0.08 },
      { band: [0.66, 0.8], rate: 0.2, quickens: 0.06, coasts: 0.12 },
      { band: [0.77, 0.91], rate: 0.12, quickens: 0.12, coasts: 0.16 },
    ],
  },
  stars: { points: [4, 5, 6], others: 7 },
  table: { room: SCRIPTORIUM, x: 0, z: 0.6, reach: 2, lesson: 'signs', high: 'unwritten' },
  telescope: {
    room: DOME_ROOM,
    x: 0,
    z: 0.4,
    reach: 2,
    lesson: 'stars',
    awake: { from: 18, to: 5 },
    rounds: 2,
    minutes: 6,
  },
  gift: { lesson: 'unwritten', relic: 'unwritten-relic' },
};

export const DUSKQUILL_RULES: DuskquillRules = {
  book: BOOK,
  stairs: {
    room: STAIRWELL,
    goes: 3.2,
    flights: [flightOf('upper', 'foot', 13), flightOf('lower', 'head', 11)],
  },
  school: SCHOOL,
};
