import {
  type Corner,
  type HalfPintRules,
  PINT_PIECES,
  type PintBuoy,
  type PintEntry,
  type PintFind,
  type PintHall,
  type PintLayer,
  type PintPeek,
  type PintPieceId,
  type PintWay,
} from '@fishly/content';
import type { PintBump } from './pintCorks.ts';
import type { QuestRecord } from './quests.ts';

/**
 * The Half-Pint (`packages/content/src/halfPint.ts`), as page and room both have
 * her: how she drifts, where the fish of a layer and the whales are at a moment,
 * and what is said between the two. Whose hand is on the helm, what a light has
 * stopped and what is found is the room's (`apps/server/src/room/HalfPint.ts`).
 * All spots in here are round the middle of a layer.
 */

/** Kept as one more quest without an end: what a player has found under water, by id. */
export const HALF_PINT_RECORD = 'half-pint-finds';

interface Spot {
  x: number;
  z: number;
}

export const pintFoundOf = (quests: readonly QuestRecord[] | undefined): readonly string[] =>
  quests?.find(({ quest }) => quest === HALF_PINT_RECORD)?.found ?? [];

const PIECES: ReadonlySet<string> = new Set(PINT_PIECES);
export const pintPieces = (found: readonly string[]): PintPieceId[] =>
  found.filter((id): id is PintPieceId => PIECES.has(id));

/** How many metres one sees across by the window she has now. */
export function pintWide({ wide, pieces }: HalfPintRules, has: readonly string[]): number {
  return pieces.reduce(
    (most, piece) => (has.includes(piece.id) ? Math.max(most, piece.wide ?? 0) : most),
    wide,
  );
}

export const pintLayer = (
  { layers }: HalfPintRules,
  id: string | undefined,
): PintLayer | undefined => layers.find((layer) => layer.id === id);

/** Whether she can go down into a layer, or by a way, with the parts she has; and take a find, for whoever has found so much. */
export const isPintOpen = (
  { needs, after = [] }: { needs?: PintPieceId; after?: readonly string[] },
  has: readonly string[],
  found: readonly string[] = [],
): boolean =>
  (needs === undefined || has.includes(needs)) && after.every((id) => found.includes(id));

/** Everything there is to be found under water, the lights and what lies in the rooms among it. */
export const pintFinds = ({
  layers,
  halls,
}: HalfPintRules): Pick<PintFind, 'id' | 'name' | 'says' | 'xp' | 'needs'>[] => [
  ...layers.flatMap(({ finds, lights }) => [
    ...finds,
    ...(lights?.buoys ?? []).map((buoy) => ({ ...buoy, xp: lights?.xp ?? 0 })),
  ]),
  ...halls.map(({ find }) => find),
];

/** The room with a pool that she waits in, by the room's id. */
export const pintHall = (
  { halls }: HalfPintRules,
  room: string | undefined,
): PintHall | undefined => halls.find((hall) => hall.room === room);

export const pintEntryAt = (
  { entries }: HalfPintRules,
  { x, z }: Spot,
  slack = 0,
): PintEntry | undefined =>
  entries.find((entry) => Math.hypot(entry.x - x, entry.z - z) <= entry.reach + slack);

/** Where a boat lies at an entry that has so many others there before it. */
export function pintLies({ lies }: PintEntry, place: number): Spot & { facing: number } {
  return {
    x: lies.x + lies.apart.x * place,
    z: lies.z + lies.apart.z * place,
    facing: (lies.facing * Math.PI) / 180,
  };
}

// ---------------------------------------------------------------- how she goes

export interface PintDrift extends Spot {
  vx: number;
  vz: number;
}

/** One fixed step of hers, with a push over the sea of up to 1. She goes no farther than the layer does. */
export function pintStep(
  rules: Pick<HalfPintRules, 'steps' | 'speed' | 'gathers' | 'drags'>,
  radius: number,
  at: PintDrift,
  push: Spot,
): PintDrift {
  const dt = 1 / rules.steps;
  const strong = Math.max(1, Math.hypot(push.x, push.z));
  const next = (v: number, p: number): number =>
    v + ((p / strong) * rules.gathers - v * (rules.gathers / rules.speed)) * dt;
  const drags = push.x === 0 && push.z === 0 ? 1 - rules.drags * dt : 1;
  const [vx, vz] = [next(at.vx, push.x) * drags, next(at.vz, push.z) * drags];
  const [x, z] = [at.x + vx * dt, at.z + vz * dt];
  const far = Math.hypot(x, z);
  if (far <= radius) return { x, z, vx, vz };
  return { x: (x / far) * radius, z: (z / far) * radius, vx: vx * 0.5, vz: vz * 0.5 };
}

/** How far off the middle of the window the light can be turned, with her parts. */
export const pintTurns = (rules: HalfPintRules, has: readonly string[]): number =>
  (pintWide(rules, has) / 2) * rules.lamp.turns;

// ---------------------------------------------------------------- what swims

/** A school that has stopped for a light or a line: so many seconds of its round are lost, and more until `until`. */
export interface PintCharm {
  lost: number;
  since?: number;
  until?: number;
  /** Fished for: not there until then. */
  gone?: number;
}

/** How far on its round a school is, in seconds. */
export function pintRound(charm: PintCharm | undefined, now: number): number {
  const { lost = 0, since, until } = charm ?? {};
  const waits = since === undefined ? 0 : Math.max(0, Math.min(now, until ?? now) - since);
  return now - lost - waits;
}

/** How far behind the first each further fish of a school swims, in seconds, and how far aside, in metres. */
const BEHIND = { fry: 0.28, fish: 0.7, ribbon: 0.7, round: 0.7, great: 1.4 } as const;
const ASIDE = { fry: 0.55, fish: 1.1, ribbon: 0.9, round: 1.2, great: 2 } as const;

/** Where one fish of a school is, and which way it looks. Nothing while the school is away. */
export function pintFishAt(
  { swims }: Pick<PintLayer, 'swims'>,
  index: number,
  member: number,
  charm: PintCharm | undefined,
  now: number,
): (Spot & { facing: number }) | undefined {
  const swim = swims[index];
  if (!swim || (charm?.gone !== undefined && now < charm.gone)) return undefined;
  const at = pintRound(charm, now) - member * BEHIND[swim.kind];
  const turn = ((at / swim.seconds) * 2 + index * 0.37) * Math.PI;
  // A round with a bend in it, so that it is not a circle one could learn.
  const facing = Math.atan2(
    Math.cos(turn) * swim.wide,
    Math.cos(turn * 2 + index) * swim.deep - Math.sin(turn) * swim.deep * 0.5,
  );
  const aside = member === 0 ? 0 : (((member * 2) % 3) - 1) * ASIDE[swim.kind];
  return {
    x: swim.x + Math.sin(turn) * swim.wide + Math.cos(facing) * aside,
    z:
      swim.z +
      Math.sin(turn * 2 + index) * swim.deep * 0.5 +
      Math.cos(turn) * swim.deep * 0.5 -
      Math.sin(facing) * aside,
    facing,
  };
}

/** The school nearest to a spot, and how far its nearest fish is. */
export function nearestPintSwim(
  layer: Pick<PintLayer, 'swims'>,
  charms: readonly (PintCharm | undefined)[],
  now: number,
  { x, z }: Spot,
): { index: number; away: number } | undefined {
  let best: { index: number; away: number } | undefined;
  for (const [index, swim] of layer.swims.entries()) {
    for (let member = 0; member < swim.count; member++) {
      const at = pintFishAt(layer, index, member, charms[index], now);
      if (!at) break;
      const away = Math.hypot(at.x - x, at.z - z);
      if (!best || away < best.away) best = { index, away };
    }
  }
  return best;
}

/** A spot on a smooth line through corners, from 0 to 1 along it. */
function onRoad(road: readonly Corner[], share: number): Spot {
  const along = Math.min(1, Math.max(0, share)) * (road.length - 1);
  const i = Math.min(road.length - 2, Math.floor(along));
  const t = along - i;
  const at = (k: number): Corner => road[Math.min(road.length - 1, Math.max(0, k))] ?? [0, 0];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const bent = (k: 0 | 1): number =>
    0.5 *
    (2 * b[k] +
      (c[k] - a[k]) * t +
      (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
      (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
  return { x: bent(0), z: bent(1) };
}

export interface PintWhaleNow extends Spot {
  facing: number;
  long: number;
  /** Its place among the pod. */
  index: number;
  isJelly?: true;
}

/** The whales of a layer at a moment, while they are on their road. */
export function pintWhalesAt({ whales }: Pick<PintLayer, 'whales'>, now: number): PintWhaleNow[] {
  if (!whales) return [];
  const { every, takes, road, pod, form } = whales;
  const into = ((now % every) + every) % every;
  if (into > takes) return [];
  let long = 0;
  for (const [i, corner] of road.entries()) {
    const last = road[i - 1];
    if (last) long += Math.hypot(corner[0] - last[0], corner[1] - last[1]);
  }
  // The last of them has to be past the end of the road as well.
  const tail = Math.max(...pod.map(({ back }) => back));
  const first = (into / takes) * (long + tail);
  return pod.flatMap((one, index) => {
    const share = (first - one.back) / long;
    if (share < 0 || share > 1) return [];
    const at = onRoad(road, share);
    const on = onRoad(road, share + 0.01);
    const before = onRoad(road, share - 0.01);
    const facing = Math.atan2(on.x - before.x, on.z - before.z);
    const { aside } = one;
    return [
      {
        ...{ index, facing, long: one.long },
        ...(form === 'jelly' && { isJelly: true as const }),
        x: at.x + Math.cos(facing) * aside,
        z: at.z - Math.sin(facing) * aside,
      },
    ];
  });
}

/** Seconds until the whales of a layer come again: 0 while they are there. */
export function pintWhalesIn(
  { whales }: Pick<PintLayer, 'whales'>,
  now: number,
): number | undefined {
  if (!whales) return undefined;
  const into = ((now % whales.every) + whales.every) % whales.every;
  return into <= whales.takes ? 0 : whales.every - into;
}

/** How far a spot is from the side of a whale, or the rim of a jelly, in metres. */
export function fromPintWhale({ x, z, facing, long, isJelly }: PintWhaleNow, spot: Spot): number {
  const [dx, dz] = [spot.x - x, spot.z - z];
  if (isJelly) return Math.max(0, Math.hypot(dx, dz) - long / 2);
  const along = dx * Math.sin(facing) + dz * Math.cos(facing);
  const aside = dx * Math.cos(facing) - dz * Math.sin(facing);
  const over = Math.max(0, Math.abs(along) - long / 2);
  return Math.max(0, Math.hypot(over, aside) - long * 0.13);
}

// ---------------------------------------------------------------- what lies there

/** What of a layer is within her reach and not yet had, whether she has the part for it or not. */
export function pintFindAt(
  { finds }: Pick<PintLayer, 'finds'>,
  { takes }: Pick<HalfPintRules, 'takes'>,
  { x, z }: Spot,
  found: readonly string[],
  slack = 0,
): PintFind | undefined {
  return finds.find(
    (find) =>
      find.x !== undefined &&
      find.z !== undefined &&
      !found.includes(find.id) &&
      Math.hypot(find.x - x, find.z - z) <= takes + slack,
  );
}

export const pintWayAt = (
  { ways }: Pick<PintLayer, 'ways'>,
  { x, z }: Spot,
  slack = 0,
): PintWay | undefined => ways.find((way) => Math.hypot(way.x - x, way.z - z) <= way.reach + slack);

// ---------------------------------------------------------------- lights, milestones, windows

const isWithin = (a: Spot, b: Spot, reach: number): boolean =>
  Math.hypot(a.x - b.x, a.z - b.z) <= reach;

/** Whether her lamp takes a flame here: at the pilot, or at a buoy that burns. */
export const isPintFlame = (
  { lights }: Pick<PintLayer, 'lights'>,
  burning: ReadonlySet<string>,
  at: Spot,
): boolean =>
  lights !== undefined &&
  (isWithin(lights.pilot, at, lights.pilot.reach) ||
    lights.buoys.some((buoy) => burning.has(buoy.id) && isWithin(buoy, at, lights.reach)));

export const pintBuoyAt = ({ lights }: Pick<PintLayer, 'lights'>, at: Spot): PintBuoy | undefined =>
  lights?.buoys.find((buoy) => isWithin(buoy, at, lights.reach));

/** Whether a spot lies in the light of a buoy that burns. */
export const isPintLit = (
  { lights }: Pick<PintLayer, 'lights'>,
  burning: ReadonlySet<string>,
  at: Spot,
): boolean =>
  lights?.buoys.some((buoy) => burning.has(buoy.id) && isWithin(buoy, at, lights.round)) ?? false;

/** Which milestone she is passing, by its place in the list. */
export function pintMileAt({ miles }: Pick<PintLayer, 'miles'>, at: Spot): number | undefined {
  const index = miles?.stones.findIndex((stone) => isWithin(stone, at, miles.reach)) ?? -1;
  return index < 0 ? undefined : index;
}

export const pintPeekAt = ({ peeks }: Pick<PintLayer, 'peeks'>, at: Spot): PintPeek | undefined =>
  peeks?.find((peek) => isWithin(peek, at, peek.reach));

// ---------------------------------------------------------------- what is said

/** What the page asks. The room says no with a reason, or does it. */
export type PintRequest =
  /** Into her where one stands or lies with a boat: into one's own, or a friend's by their id in the room. */
  | { type: 'in'; owner?: string }
  | { type: 'out' }
  | { type: 'dive'; layer: string }
  | { type: 'up' }
  | { type: 'way'; id: string }
  | { type: 'take'; id: string }
  /** Out of the pool of the hall, back into her. */
  | { type: 'back' }
  | ({ type: 'helm' } & PintDrift)
  | ({ type: 'lamp' } & Spot);

export const PINT_PROBLEMS = [
  'errand',
  'away',
  'busy',
  'crew',
  'full',
  'many',
  'helm',
  'shut',
  'gone',
  'apart',
  'had',
  'suit',
] as const;
export type PintProblem = (typeof PINT_PROBLEMS)[number];

/** One of them, as every page hears of her. `crew` is by their ids in the room, in the order in which they sit. */
export interface PintHull {
  index: number;
  owner: string;
  crew: readonly string[];
  /** Whose hand is on the helm, and who turns the light. Whoever is alone has it shine straight down. */
  helm?: string;
  lamp?: string;
  has: readonly string[];
  entry: string;
  /** Her place among those at the entry, while she is up. */
  place?: number;
  layer?: string;
}

/** One that moves: her place among them, where she is, how fast she goes, and where her light falls from her middle. */
export type PintMove = readonly [
  index: number,
  x: number,
  z: number,
  vx: number,
  vz: number,
  lightX: number,
  lightZ: number,
];

export type PintMessage =
  | { type: 'found'; found: readonly string[]; lent: boolean }
  | { type: 'hulls'; hulls: readonly PintHull[] }
  /** To everybody in a layer, on the room's own clock in seconds. */
  | { type: 'moves'; now: number; at: readonly PintMove[] }
  | { type: 'charms'; layer: string; now: number; charms: readonly (PintCharm | null)[] }
  | {
      type: 'went';
      to: 'in' | 'out' | 'down' | 'up' | 'hall' | 'pipe' | 'back';
      layer?: string;
      room?: string;
      /** Said on the way, where that is no pipe. */
      says?: string;
    }
  /** Something new: what it is by its id, and how much XP came with it. */
  | { type: 'got'; id: string; xp: number }
  | ({ type: 'put' } & Spot)
  /** Which buoys burn in a layer, and which of them has just come on. */
  | { type: 'lights'; layer: string; burning: readonly string[]; lit?: string }
  /** Seconds that the flame in her lamp has left from now: nothing once it is out. */
  | { type: 'flame'; left: number }
  /** How many milestones she has passed in their order, and what is wrong: one out of its turn, or no end without them. */
  | { type: 'mile'; passed: number; wrong?: 'order' | 'end' }
  /** One of the Corks has been nudged, there and then, on the room's own clock. */
  | ({ type: 'bump'; layer: string; now: number } & PintBump)
  /** She has looked in at a window: how many are in there. And to those in there, what they saw. */
  | { type: 'peek'; people: number }
  | { type: 'seen'; words: string }
  | { type: 'refused'; problem: PintProblem };

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
const isWord = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= 40;

/** What a page sent, if it makes sense. */
export function readPintRequest(raw: unknown): PintRequest | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const { type, owner, layer, id, x, z, vx, vz } = raw as Record<string, unknown>;
  switch (type) {
    case 'in':
      return isWord(owner) ? { type, owner } : { type };
    case 'out':
    case 'up':
    case 'back':
      return { type };
    case 'dive':
      return isWord(layer) ? { type, layer } : undefined;
    case 'way':
    case 'take':
      return isWord(id) ? { type, id } : undefined;
    case 'helm':
      return isNumber(x) && isNumber(z) && isNumber(vx) && isNumber(vz)
        ? { type, x, z, vx, vz }
        : undefined;
    case 'lamp':
      return isNumber(x) && isNumber(z) ? { type, x, z } : undefined;
    default:
      return undefined;
  }
}
