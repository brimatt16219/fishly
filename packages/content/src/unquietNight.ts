import { HUNTS } from './hunts.ts';
import type { Hunt, HuntPay, HuntThing } from './huntTypes.ts';
import { INSIDE_ROOMS } from './insides/index.ts';
import { NIGHT_ANVILS, NIGHT_LAMPS, PILLOW } from './insides/nightInsides.ts';
import type { Corner } from './types.ts';

/**
 * The Unquiet Night (task 5.30): whoever lies down on the giant's pillow at the top of
 * Coral Steps dreams of the great fish, one after another. Each comes to a round pool in
 * the dark, in a short form of its own, with the one thing that it always has.
 *
 * Those that everybody pulls at together can be dreamt. Each must say here how
 * (`DREAMT`), or why not (`UNDREAMT`): a test fails for one that does neither.
 */

export interface NightRules {
  pillow: typeof PILLOW;
  /** Who may lie down: from this level, with so many different great fish or bosses landed. */
  level: number;
  different: number;
  /** How many lie on it at once, and the rooms to dream in, by their ids. */
  party: number;
  rooms: readonly string[];
  /** Where in a room each of them lies, as an angle round its middle, and how far out. */
  lies: { angles: readonly number[]; out: number };
  flames: number;
  /** Great fish to a watch. */
  watch: number;
  /** What each watch of a night is saved as among a player's hunts. Never change one. */
  watches: readonly string[];
  /** Seconds: for others to lie down as well; between two fish; by the lit window; and once all is over. */
  gathers: number;
  between: number;
  rests: number;
  ends: number;
  /** What a watch is paid with, once a week for each, from a level on. */
  pays: readonly (HuntPay & { level: number })[];
}

export const NIGHT: NightRules = {
  pillow: PILLOW,
  level: 40,
  different: 5,
  party: 4,
  rooms: INSIDE_ROOMS.filter(({ inside }) => inside.id === 'the-unquiet-night').map(
    ({ room }) => room.id,
  ),
  lies: { angles: [0.35, -0.35, 0.7, -0.7], out: 14.6 },
  flames: 3,
  watch: 5,
  watches: ['night-watch-1', 'night-watch-2'],
  gathers: 15,
  between: 7,
  rests: 30,
  ends: 12,
  // What the six minutes of a watch bring somebody who fishes instead (`hunt.mjs night`).
  pays: [
    { level: 1, coins: 1100, xp: 800 },
    { level: 60, coins: 2000, xp: 1300 },
    { level: 95, coins: 3000, xp: 1900 },
    { level: 135, coins: 4200, xp: 2500 },
    { level: 180, coins: 5800, xp: 3200 },
    { level: 235, coins: 8000, xp: 4200 },
  ],
};

/** Of a way and a rule, round the middle of the pool. */
interface Dream {
  way: Hunt['way'];
  thing: HuntThing;
  /** The share of its strength it has here, if not the usual one. */
  share?: number;
}
type ThingOf<K extends HuntThing['kind']> = Extract<HuntThing, { kind: K }>;

const round = (out: number, count = 8, turns = 1): Corner[] =>
  Array.from({ length: count * turns }, (_, i): Corner => {
    const way = (i / count) * Math.PI * 2;
    return [Math.sin(way) * out, Math.cos(way) * out];
  });

/** A rule is made from the fish's own, so that what one learned in earnest holds in a dream as well. */
const from =
  <K extends HuntThing['kind']>(
    kind: K,
    way: Hunt['way'],
    make: (thing: ThingOf<K>) => ThingOf<K>,
    share?: number,
  ) =>
  ({ id, thing }: Hunt): Dream => {
    if (thing.kind !== kind) throw new Error(`${id} is not dreamt by the rule it has`);
    return { way, thing: make(thing as ThingOf<K>), ...(share !== undefined && { share }) };
  };

const STILL: Hunt['way'] = { corners: [[0, 0]], speed: 0 };
const slowly = (out: number, speed: number): Hunt['way'] => ({
  corners: round(out),
  closed: true,
  speed,
});

/** By the lamps on the bank, in the order in which they stand in the room. */
const LAMPS: readonly Corner[] = [
  [0, -NIGHT_LAMPS],
  [NIGHT_LAMPS, 0],
  [0, NIGHT_LAMPS],
  [-NIGHT_LAMPS, 0],
];

export const DREAMT: Readonly<Record<string, (hunt: Hunt) => Dream>> = {
  yawnshell: from('yawn', STILL, (thing) => ({ ...thing, sleeps: 9, soonest: 3, opens: 22 })),
  'hum-below': from(
    'meetings',
    // It goes round and round under the pool, and never gets anywhere.
    { corners: round(1.5, 8, 14), speed: 2 },
    (thing) => ({
      ...thing,
      wins: 2,
      every: 4,
      up: 34,
      drifts: 0.06,
      held: 0.03,
      hums: { ...thing.hums, every: 4, reach: 30 },
    }),
    0.7,
  ),
  bailiff: from('ropes', STILL, (thing) => ({
    ...thing,
    ropes: [
      [10, -10],
      [10, 10],
      [-10, 10],
      [-10, -10],
    ],
    every: 18,
    slips: 4,
  })),
  slowburn: from('crust', slowly(3, 0.35), (thing) => ({
    ...thing,
    anvils: NIGHT_ANVILS,
    strokes: 4,
  })),
  'long-drink': from(
    'gulps',
    {
      corners: [
        [10, -4],
        [5, 1],
        [-3, 0],
        [-9, 5],
      ],
      speed: 0,
    },
    (thing) => ({ ...thing, drinks: 6, falls: 1.3, slowest: 0.8 }),
  ),
  'stray-point': from('strikes', slowly(1.2, 0.2), (thing) => ({ ...thing, every: 14 })),
  'old-douse': from(
    'lamps',
    { corners: LAMPS.map(([x, z]): Corner => [x * 0.66, z * 0.66]), stops: true, speed: 5 },
    (thing) => ({ ...thing, lamps: LAMPS, reach: 1.9 }),
  ),
  stairgoer: from(
    'climbs',
    {
      corners: [
        [-6, -5],
        [6, -3],
        [0, 7],
      ],
      stops: true,
      speed: 3.5,
    },
    (thing) => ({ ...thing, sits: 50, cheers: { ...thing.cheers, near: 22 } }),
    0.62,
  ),
  'nobodys-ship': from('lure', slowly(1.6, 0.2), (thing) => ({
    ...thing,
    rings: 2,
    flees: { metres: 5, seconds: 4 },
  })),
  // These two lie still: one goes from side to side of them, and they must not turn meanwhile.
  'the-quarrel': from('quarrel', STILL, (thing) => ({ ...thing })),
  bergback: from('sides', STILL, (thing) => ({ ...thing, every: 20 })),
  'one-outside': from('leads', STILL, (thing) => ({ ...thing, turns: [0.35, 0.7] })),
};

/** Of those that all pull at together, the ones that are never dreamt, and why. */
export const UNDREAMT: Readonly<Record<string, string>> = {
  'sinker-taker': 'It lies two thousand metres down, and there is no such depth under a pillow.',
  'small-tug':
    'It needs four lines that hang out of a cloud, and over a pillow there is only a ceiling.',
};

/** The usual share of its strength that a great fish has in a dream. */
export const DREAMT_SHARE = 0.42;

/** The great fish of the night, the easiest first. */
export const NIGHT_FISH: readonly Hunt[] = HUNTS.hunts
  .filter(({ id }) => Object.hasOwn(DREAMT, id))
  .sort((a, b) => a.level - b.level);

/** Seconds that one stays for: twice what somebody alone needs who knows what to do. */
const STAYS = 150;

type Move = (corners: readonly Corner[]) => Corner[];

function thingAt(thing: HuntThing, there: Move): HuntThing {
  switch (thing.kind) {
    case 'ropes':
      return { ...thing, ropes: there(thing.ropes) };
    case 'lamps':
      return { ...thing, lamps: there(thing.lamps) };
    case 'crust': {
      const [one = [0, 0], other = [0, 0]] = there(thing.anvils);
      return { ...thing, anvils: [one, other] };
    }
    default:
      return thing;
  }
}

/** In a dream a line goes on for so much farther, in metres: from the bank to the middle of the pool. */
const FARTHER = 6;
const NOTHING: HuntPay = { coins: 0, xp: 0 };

/** A great fish as it is dreamt in one of the rooms. The night pays for all of them at once. */
export function dreamOf(hunt: Hunt, room: { x: number; z: number }): Hunt {
  const dream = DREAMT[hunt.id]?.(hunt);
  if (!dream) throw new Error(`Nobody dreams of ${hunt.id}`);
  const there: Move = (corners) => corners.map(([x, z]): Corner => [x + room.x, z + room.z]);
  // It lies in no lava here and on no stair, and nobody fishes beside it.
  const { lies: _lies, heat: _heat, faced: _faced, within: _within, ...rest } = hunt;
  return {
    ...rest,
    way: { ...dream.way, corners: there(dream.way.corners) },
    thing: thingAt(dream.thing, there),
    reach: hunt.reach + FARTHER,
    stays: STAYS,
    tells: 40,
    dreamt: true,
    words: {
      ...hunt.words,
      where: 'A dream',
      news: '',
      gone: 'It has turned into something else, as things do in dreams.',
      landed: 'You have it. When you look, there is nothing in your hands.',
    },
    pays: { helped: NOTHING, gone: NOTHING },
  };
}

/** Every great fish in every room of the night. */
export const NIGHT_DREAMS: readonly (readonly Hunt[])[] = NIGHT.rooms.map((id) => {
  const place = INSIDE_ROOMS.find(({ room }) => room.id === id);
  return NIGHT_FISH.map((hunt) => dreamOf(hunt, place?.sea ?? { x: 0, z: 0 }));
});
const ALL = [...HUNTS.hunts, ...NIGHT_DREAMS.flat()];

/** A page is told which one it is by a number: those out in the world first, and then those of each room. */
export const kindOf = (hunt: Hunt): number => ALL.indexOf(hunt);
export const huntOfKind = (kind: number): Hunt | undefined => ALL[kind];
