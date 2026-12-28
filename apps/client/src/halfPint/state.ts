import type { Corner, HalfPintRules, PintLayer } from '@fishly/content';
import {
  isPintOpen,
  type PintCharm,
  type PintHull,
  type PintProblem,
  type PintWhaleNow,
  pintFindAt,
  pintFishAt,
  pintWayAt,
} from '@fishly/shared';
import type { Placement } from '../models/ModelLibrary';

/** What the page works out for itself about the Half-Pint. All spots in a layer are round its middle. */

export interface Spot {
  x: number;
  z: number;
}

const HULL = 'half-pint-';
/** Which of them somebody is in, by the id of what they are aboard. */
export function hullIndex(aboard: string | undefined): number | undefined {
  if (!aboard?.startsWith(HULL)) return undefined;
  const index = Number(aboard.slice(HULL.length));
  return Number.isInteger(index) && index >= 0 ? index : undefined;
}
export const hullId = (index: number): string => `${HULL}${index}`;

export const PINT_REFUSED: Readonly<Record<PintProblem, string>> = {
  errand: 'She is for whoever has done the yard a good turn. Ask on the slip.',
  away: 'You are too far off for that.',
  busy: 'Not with a line in the water.',
  crew: 'Somebody aboard has a line out, or is not back yet.',
  full: 'There is no room left in her. She is the size of a bath.',
  many: 'They are all out just now. Try again in a while.',
  helm: 'Another hand is on the helm.',
  shut: 'She cannot do that yet.',
  gone: 'She is not there any more.',
  apart: 'You two are kept apart.',
  had: 'You have that already.',
  suit: 'Everybody aboard would want a warmer suit for that.',
};

/** The same numbers for the same seed, from 0 to 1. */
export function seeded(seed: number): () => number {
  let state = seed * 7919 + 17;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

/** How far a spot is from a line through corners. */
export function fromLine(line: readonly Corner[], { x, z }: Spot): number {
  let best = Number.POSITIVE_INFINITY;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1] as Corner;
    const [bx, bz] = line[i] as Corner;
    const [dx, dz] = [bx - ax, bz - az];
    const along = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1);
    const t = Math.max(0, Math.min(1, along));
    best = Math.min(best, Math.hypot(ax + dx * t - x, az + dz * t - z));
  }
  return best;
}

/** What grows stands so far off the chain, and off everything that was put there, in metres. */
const CLEAR_OF_CHAIN = 1.9;
const CLEAR_OF_THINGS = 3.4;
const CLEAR_OF_FINDS = 2.6;
/** Past where she can go something is still in sight. */
const PAST = 9;
/** Metres from one link of the chain to the next. */
const LINK = 0.9;

/** Everything that stands in a layer and never moves, round its middle. */
export function standing(layer: PintLayer): Placement[] {
  const { chain, things, grows, finds, ways, radius, link, bare = [], lights, miles } = layer;
  const [model, every] = link ? [link.model, link.every] : ['deep-chain', LINK];
  const out: Placement[] = things.map(([model, x, z, turn = 0, variant = 0, scale = 1]) => ({
    ...{ model, x, y: 0, z, turn: (turn * Math.PI) / 180, variant, scale },
  }));
  for (let i = 1; i < chain.length; i++) {
    const [ax, az] = chain[i - 1] as Corner;
    const [bx, bz] = chain[i] as Corner;
    const long = Math.hypot(bx - ax, bz - az);
    const turn = Math.atan2(bx - ax, bz - az);
    for (let far = 0; far < long; far += every) {
      const t = far / long;
      out.push({
        ...{ model, x: ax + (bx - ax) * t, y: 0, z: az + (bz - az) * t },
        // A chain lies as it fell, and paving as it was laid.
        turn: turn + (link ? 0 : Math.sin((far + i) * 1.7) * 0.12),
      });
    }
  }
  const next = seeded(grows.seed);
  // What the page puts there by what the room says of it: lights, milestones, the end of a road.
  const put = [...(lights ? [lights.pilot, ...lights.buoys] : []), ...(miles?.stones ?? [])];
  const isClear = (at: Spot): boolean =>
    fromLine(chain, at) > (link?.clear ?? CLEAR_OF_CHAIN) &&
    bare.every(([x, z, far]) => Math.hypot(x - at.x, z - at.z) > far) &&
    put.every(({ x, z }) => Math.hypot(x - at.x, z - at.z) > CLEAR_OF_THINGS) &&
    (!miles || Math.hypot(miles.ends.x - at.x, miles.ends.z - at.z) > CLEAR_OF_THINGS * 2) &&
    things.every(([, x, z]) => Math.hypot(x - at.x, z - at.z) > CLEAR_OF_THINGS) &&
    [...finds, ...ways].every(
      ({ x, z }) =>
        x === undefined || z === undefined || Math.hypot(x - at.x, z - at.z) > CLEAR_OF_FINDS,
    );
  for (const [model, variants, count] of grows.models) {
    for (let i = 0; i < count; i++) {
      const [turn, far] = [next() * Math.PI * 2, Math.sqrt(next()) * (radius + PAST)];
      const at = { x: Math.sin(turn) * far, z: Math.cos(turn) * far };
      const [variant, size, facing] = [Math.floor(next() * variants), next(), next()];
      if (!isClear(at)) continue;
      out.push({ model, ...at, y: 0, variant, scale: 0.8 + size * 0.5, turn: facing * 6.283 });
    }
  }
  return out;
}

export interface Ring {
  /** Which way it lies, in the world: metres from her. */
  x: number;
  z: number;
  /** One to three rings: the nearer, the more. */
  rings: 1 | 2 | 3;
  isWhale: boolean;
}

/** What the ear hears beyond the window: great fish, and whales. */
export function heard(
  { hears }: Pick<HalfPintRules, 'hears'>,
  layer: Pick<PintLayer, 'swims'>,
  charms: readonly (PintCharm | null | undefined)[],
  whales: readonly PintWhaleNow[],
  now: number,
  at: Spot,
  sees: number,
): Ring[] {
  const greats = layer.swims.flatMap((swim, i) => {
    if (swim.kind !== 'great') return [];
    const spot = pintFishAt(layer, i, 0, charms[i] ?? undefined, now);
    return spot ? [{ x: spot.x, z: spot.z, isWhale: false }] : [];
  });
  const all = [...greats, ...whales.map(({ x, z }) => ({ x, z, isWhale: true }))];
  return all.flatMap(({ isWhale, ...one }): Ring[] => {
    const [x, z] = [one.x - at.x, one.z - at.z];
    const away = Math.hypot(x, z);
    if (away > hears || away < sees) return [];
    const rings = away < hears / 3 ? 3 : away < (hears * 2) / 3 ? 2 : 1;
    return [{ x, z, rings, isWhale }];
  });
}

export interface AtHand {
  type: 'take' | 'way';
  id: string;
  label: string;
  /** Said in place of doing it, where she lacks the part. */
  without?: string;
}

/** What the button is for where she is now. */
export function atHand(
  rules: Pick<HalfPintRules, 'takes'>,
  layer: Pick<PintLayer, 'finds' | 'ways' | 'miles'>,
  at: Spot,
  {
    has,
    found,
    isHelm,
    passed = 0,
  }: { has: readonly string[]; found: readonly string[]; isHelm: boolean; passed?: number },
): AtHand | undefined {
  const find = pintFindAt(layer, rules, at, found);
  if (find) {
    const name = find.name.charAt(0).toLowerCase() + find.name.slice(1);
    return {
      ...{ type: 'take', id: find.id, label: `${find.needs ? 'Knock on' : 'Take'} ${name}` },
      ...(!isPintOpen(find, has) && { without: find.without ?? '' }),
    };
  }
  const { miles } = layer;
  const near = isHelm ? pintWayAt(layer, at) : undefined;
  // At the end of a road there is nothing until its milestones have been passed.
  const way = near && near.id === miles?.way && passed < miles.stones.length ? undefined : near;
  return (
    way && {
      ...{ type: 'way', id: way.id, label: way.label },
      ...(!isPintOpen(way, has) && { without: way.without ?? '' }),
    }
  );
}

/** Those of others that lie at an entry with room in them. One place is kept for whose she is. */
export const boardable = (
  hulls: readonly PintHull[],
  entry: string,
  own: string | undefined,
  places: number,
): string[] =>
  hulls.flatMap((hull) => {
    const guests = hull.crew.filter((id) => id !== hull.owner).length;
    const isThere = hull.entry === entry && hull.layer === undefined && hull.owner !== own;
    return isThere && guests < places - 1 ? [hull.owner] : [];
  });
