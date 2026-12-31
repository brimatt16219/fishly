import { LEVER, LONGWHILE_AT, onLongwhile } from './places/longwhile/at.ts';
import { HOLES, UNDER_ICE } from './places/longwhile/shape.ts';
import type { AreaId, Boat, Corner } from './types.ts';

/**
 * What Longwhile, the island of hours, does by itself (task 5.141): its great lever, which sends
 * the four seasons on by a quarter for everybody; the holes that one saws in the Long Ice; the
 * thirteenth stroke; and the platforms in the Works, which go by the clock. Seconds are real ones.
 * The rules are in `packages/shared/src/longwhile.ts`.
 */
interface Spot {
  x: number;
  z: number;
}

/** The great lever. Only looks and fish change by it: nothing that is walked on. */
export interface SeasonTurnRules {
  lever: Spot & { reach: number };
  /** Seconds that the bells warn before the quarters move, and before they move back. */
  warns: number;
  /** Seconds that they are turned, and that the lever rests afterwards. */
  lasts: number;
  rests: number;
}

/** The holes in the Long Ice. A sawn one is there for everybody until it has frozen over. */
export interface IceHoleRules {
  habitat: string;
  holes: readonly Spot[];
  reach: number;
  /** Seconds that sawing takes, and that a hole stays open. */
  saws: number;
  open: number;
  /** What somebody reads who casts onto one that is frozen over. */
  shut: string;
}

/** At noon the tower strikes once too often, and there is a door in its leg for an hour of the game. */
export interface ThirteenthRules {
  /** The hour at which the door opens and at which it is gone, and the one at which it begins to strike. */
  opens: number;
  shuts: number;
  strikes: number;
  /** From this near the middle of the island the strokes are heard. */
  heard: number;
}

/** A platform of the Works: it goes to and fro between two edges by itself. */
export interface WorksPlatform {
  id: string;
  /** The middle of its floor at both ends, round the middle of the room, and how high. */
  low: Spot & { y: number };
  high: Spot & { y: number };
  /** Where one steps on and is put down, at each end. */
  from: Spot;
  to: Spot;
  /** Seconds that it is ahead of the others. */
  ahead: number;
}
export interface WorksRules {
  room: string;
  /** Seconds that a platform stands at each end, and that it is on its way. */
  stands: number;
  travels: number;
  reach: number;
  body: Boat;
  /** Wheels that turn: where, which way they face in degrees, which of the three, and how many turns a minute. */
  cogs: readonly (readonly [
    x: number,
    y: number,
    z: number,
    turn: number,
    variant: number,
    speed: number,
  ])[];
  platforms: readonly WorksPlatform[];
}

export interface LongwhileRules {
  place: string;
  area: AreaId;
  middle: Spot;
  turn: SeasonTurnRules;
  ice: IceHoleRules;
  thirteenth: ThirteenthRules;
  works: WorksRules;
}

const middleOf = (outline: readonly Corner[]): Spot => {
  const sum = outline.reduce(([ax, az], [x, z]): Corner => [ax + x, az + z], [0, 0]);
  return onLongwhile(sum[0] / outline.length, sum[1] / outline.length);
};

/** The floors of the Works, from the lowest: `insides/longwhileInsides.json` has the same. */
export const WORKS_FLOORS = [1, 3.2, 5.6, 8, 10.4] as const;
const [GROUND, FIRST, SECOND, THIRD, FOURTH] = WORKS_FLOORS;

export const LONGWHILE_RULES: LongwhileRules = {
  place: 'longwhile',
  area: 'far-isles',
  middle: LONGWHILE_AT,
  turn: {
    lever: { ...onLongwhile(LEVER.x, LEVER.z), reach: 2.2 },
    warns: 12,
    lasts: 240,
    rests: 240,
  },
  ice: {
    habitat: UNDER_ICE,
    holes: HOLES.map(middleOf),
    reach: 2.6,
    saws: 3,
    open: 300,
    shut: 'The ice is whole here. Stand by the mark and saw it open first.',
  },
  thirteenth: { opens: 12, shuts: 13, strikes: 11.75, heard: 150 },
  works: {
    room: 'the-works',
    stands: 6,
    travels: 6,
    reach: 1.7,
    body: {
      id: 'works-platform',
      name: 'Platform',
      description: 'A tooth of the great wheel, planed flat, with a rail.',
      fleet: 'odd',
      level: 1,
      places: 6,
      length: 2.6,
      beam: 2.6,
      deck: [[-1.1, -1.1, 1.1, 1.1, 0]],
      speed: 0,
      turn: 0,
      gather: 1,
      helm: { x: 0, z: 0 },
      posts: [],
      soldIn: null,
      price: 0,
      earn: { by: 'made' },
    },
    cogs: [
      [6, 3.95, 3, 0, 0, 2],
      [-2.6, 4.2, -7.5, 0, 0, -1.5],
      [1.75, 6.05, -7.5, 0, 1, 2.25],
      [1.6, 2.9, -7.45, 0, 2, -3.5],
      [11.7, 6.6, -5.5, 0, 0, 1.5],
      [15.4, 4.2, -5.45, 0, 1, -2.25],
      [15.9, 7.6, -5.5, 0, 2, 3.5],
      [-12.2, 3.2, -0.55, 0, 1, 2.25],
      [-15.2, 2.7, -0.5, 0, 2, -3.5],
      [-9.05, 3.1, -4.4, 90, 1, -2.25],
      [2, 12.4, -14.5, 0, 0, 1.5],
      [-3.1, 13.2, -14.5, 0, 1, -2.25],
      [-17.5, 11.6, 1.6, 90, 0, -1.5],
    ],
    // Between the same five floors as the stairs, one after another as somebody comes to them.
    platforms: [
      {
        id: 'first',
        low: { x: -4.3, y: GROUND, z: 7.5 },
        high: { x: -6.8, y: FIRST, z: 7.5 },
        from: { x: -1.9, z: 7.5 },
        to: { x: -9.4, z: 7.5 },
        ahead: 0,
      },
      {
        id: 'second',
        low: { x: -11.4, y: FIRST, z: 2.8 },
        high: { x: -11.4, y: SECOND, z: 0.2 },
        from: { x: -11.4, z: 5.4 },
        to: { x: -11.4, z: -2.4 },
        ahead: 8,
      },
      {
        id: 'third',
        low: { x: -8.3, y: SECOND, z: -9.4 },
        high: { x: -6.2, y: THIRD, z: -9.4 },
        from: { x: -10.9, z: -9.4 },
        to: { x: -3.6, z: -9.4 },
        ahead: 16,
      },
      {
        id: 'fourth',
        low: { x: 5.2, y: THIRD, z: -9.4 },
        high: { x: 7.8, y: FOURTH, z: -9.4 },
        from: { x: 2.6, z: -9.4 },
        to: { x: 10.4, z: -9.4 },
        ahead: 0,
      },
    ],
  },
};
