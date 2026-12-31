import type {
  BookId,
  ChainId,
  CrewId,
  DoorKind,
  DoorSide,
  HazardKind,
  Inside,
  InsideDoor,
  Opens,
  PlacedRoom,
  RainId,
  Rod,
  TimeOfDay,
  Weather,
} from '@fishly/content';
import type { SongWay } from './choir.ts';

/**
 * Insides: which room a spot is in, and what the doors between rooms let
 * through. A room is a floor on the sea's own map, so where a player is says
 * which room they are in, and nothing else has to be kept or sent. Going
 * through a door is asked of the room on the server, which decides it by the
 * rules here.
 */

/** The room of an inside that a spot is in, if any. */
export function insideAt(
  rooms: readonly PlacedRoom[],
  x: number,
  z: number,
): PlacedRoom | undefined {
  return rooms.find(({ sea }) => Math.hypot(x - sea.x, z - sea.z) <= sea.radius);
}

/** What a player has done, as far as a door minds. */
export interface Done {
  records: Iterable<{ quest: string; step: number; done: boolean }>;
  places: readonly string[];
  /** The hour outside, and whether the giant of Emberjaw dreams of something they whispered. */
  time?: TimeOfDay;
  dreams?: boolean;
  /** The rains they have let back in at the temple of Swelter. */
  rains?: readonly RainId[];
  /** Their ranks with the crews of Lashings. */
  ranks?: Readonly<Partial<Record<CrewId, number>>>;
  /** Whether they have said tonight's word at the old boat of Lanternquay. */
  word?: boolean;
  /** The rods they own, for a door that asks to see one. */
  rods?: readonly Pick<Rod, 'id' | 'soldIn'>[];
  /** What they own gear against, for a door that wants to feel a coat. */
  warm?: readonly HazardKind[];
  /** Whether the seventh wave has just gone out from before the door under the breakwater. */
  wave?: boolean;
  /** Whether it is night and no moon lies in the Moon Basin (`late.ts`). */
  moonless?: boolean;
  /** The weather, for the foot of the rainbow (`fleeting.ts`). */
  weather?: Weather;
  /** Whether the slab of the Upturned Glass is up (`placeTricks.ts`). */
  slab?: boolean;
  /** Whether the plug of the Plughole is out (`undertow.ts`). */
  plug?: boolean;
  /** The book of the Lending Rocks that is out in their name (`lending.ts`). */
  book?: BookId | undefined;
  /** Whether the thirteenth door of Longwhile is there (`longwhile.ts`). */
  thirteenth?: boolean;
  /** Whether the great splash of Thunderhearth stands open (`thunderhearth.ts`). */
  tune?: boolean;
  /** The chains of light under Glowering that stand at their doors (`glowering.ts`). */
  chains?: readonly ChainId[];
  /** What holds of the song of the Sunken Choir (`choir.ts`). */
  songs?: readonly SongWay[];
  /** The great bosses they have stood through a fight with, won or lost, by id. */
  fought?: readonly string[];
}

/** Whether a door that asks to see a rod would take this one. */
export const isShown = (
  { soldIn, rods = [] }: NonNullable<Opens['shows']>,
  rod: Pick<Rod, 'id' | 'soldIn'>,
): boolean => rods.includes(rod.id) || (soldIn !== undefined && rod.soldIn === soldIn);

/** Whether a player has done what something asks for. */
export function hasDone(
  {
    quest,
    found,
    time,
    dreams,
    word,
    shows,
    ranks = {},
    rains,
    warm,
    wave,
    song,
    fought,
    moonless,
    slab,
    plug,
    thirteenth,
    tune,
    chain,
    book,
    weather,
  }: Opens,
  done: Done,
): boolean {
  const { records, places } = done;
  if (shows && !done.rods?.some((rod) => isShown(shows, rod))) return false;
  if (warm && !done.warm?.includes(warm)) return false;
  for (const [crew, least] of Object.entries(ranks)) {
    if ((done.ranks?.[crew as CrewId] ?? 0) < least) return false;
  }
  if (dreams && !done.dreams) return false;
  if (wave && !done.wave) return false;
  if (moonless && !done.moonless) return false;
  if (slab && !done.slab) return false;
  if (plug && !done.plug) return false;
  if (thirteenth && !done.thirteenth) return false;
  if (tune && !done.tune) return false;
  if (chain && !done.chains?.includes(chain)) return false;
  if (book && done.book !== book) return false;
  if (weather && !(done.weather && weather.includes(done.weather))) return false;
  if (song && !done.songs?.includes(song)) return false;
  if (fought && !done.fought?.includes(fought)) return false;
  if (rains?.some((rain) => !done.rains?.includes(rain))) return false;
  if (word && !done.word) return false;
  if (time && !(done.time && time.includes(done.time))) return false;
  if (found !== undefined && !places.includes(found)) return false;
  if (!quest) return true;
  for (const record of records) {
    if (record.quest !== quest.id) continue;
    return record.done || (quest.from !== undefined && record.step >= quest.from);
  }
  return false;
}

/** One side of a door as it stands on the sea's map, and what lies beyond it. */
export interface Threshold {
  door: InsideDoor;
  inside: Inside;
  side: 'a' | 'b';
  /** The room it is in, by its id, or nothing out of doors. */
  room?: string;
  label: string;
  x: number;
  z: number;
  reach: number;
  /** Where whoever goes through comes out. */
  to: { room?: string; x: number; z: number; facing: number };
}

const DEGREE = Math.PI / 180;

/** Every side of every door that can be gone in by. */
export function thresholdsOf(
  insides: readonly Inside[],
  rooms: readonly PlacedRoom[],
): Threshold[] {
  const middle = (room: string | undefined) =>
    rooms.find(({ room: one }) => one.id === room)?.sea ?? { x: 0, z: 0 };
  const placed = (inside: Inside, door: InsideDoor, side: 'a' | 'b'): Threshold => {
    const from: DoorSide = door[side];
    const to: DoorSide = door[side === 'a' ? 'b' : 'a'];
    const [here, there] = [middle(from.room), middle(to.room)];
    return {
      door,
      inside,
      side,
      ...(from.room !== undefined && { room: from.room }),
      label: from.label,
      x: here.x + from.x,
      z: here.z + from.z,
      reach: from.reach,
      to: {
        ...(to.room !== undefined && { room: to.room }),
        x: there.x + to.stand.x,
        z: there.z + to.stand.z,
        facing: to.stand.facing * DEGREE,
      },
    };
  };
  return insides.flatMap((inside) =>
    inside.doors.flatMap((door) => [
      placed(inside, door, 'a'),
      ...(door.oneWay ? [] : [placed(inside, door, 'b')]),
    ]),
  );
}

/** Whether a door lets a player through from one side. The way back always does. */
export const isOpen = ({ door, side }: Threshold, done: Done): boolean =>
  side === 'b' || !door.opens || hasDone(door.opens, done);

/**
 * Whether one goes through by walking into it, with no button: a door or a
 * stair from inside, while it is open. Out of doors a player who passes a
 * house has not meant to call.
 */
export const isWalkedInto = ({ door, room }: Threshold): boolean =>
  room !== undefined && (door.kind === 'door' || door.kind === 'stairs');

/** Seconds it is dark on the way through. */
export const DARK_SECONDS: Readonly<Record<DoorKind, number>> = {
  door: 0.45,
  stairs: 0.6,
  ladder: 0.7,
  lift: 1,
  crawl: 0.8,
  slide: 0.9,
  page: 0.6,
};

/**
 * The first door to take from one place to another, each a room by its id or
 * nothing for out of doors, or nothing if they are the same or no way leads
 * there. From outside the nearest of several is taken, and to another inside
 * it is out of this one first.
 */
export function wayThrough(
  thresholds: readonly Threshold[],
  from: { room?: string | undefined; x: number; z: number },
  to: string | undefined,
  done: Done,
): Threshold | undefined {
  if (from.room === to) return undefined;
  const open = thresholds.filter((one) => isOpen(one, done));
  const away = ({ x, z }: Threshold): number => Math.hypot(x - from.x, z - from.z);
  const first = open.filter(({ room }) => room === from.room).sort((a, b) => away(a) - away(b));
  // Outward from every first door at once, a door at a time.
  let edge = first.map((begin) => ({ begin, at: begin.to.room }));
  const seen = new Set<string | undefined>([from.room]);
  while (edge.length > 0) {
    const there = edge.find(({ at }) => at === to);
    if (there) return there.begin;
    const next: typeof edge = [];
    for (const { begin, at } of edge) {
      if (seen.has(at)) continue;
      seen.add(at);
      // Out of doors there is all the world: no way leads through it.
      if (at === undefined) continue;
      for (const one of open) if (one.room === at) next.push({ begin, at: one.to.room });
    }
    edge = next;
  }
  // A room of another inside: out of this one first.
  if (from.room === undefined || to === undefined) return undefined;
  return wayThrough(thresholds, from, undefined, done);
}

/** Where somebody in a room is out of doors: before the nearest way in from the world to where they are. */
export function outOf(
  thresholds: readonly Threshold[],
  room: string,
): { x: number; z: number } | undefined {
  const inside = thresholds.find((one) => one.room === room)?.inside;
  const seen = new Set([room]);
  let edge = [room];
  while (edge.length > 0) {
    const next: string[] = [];
    for (const at of edge) {
      for (const one of thresholds) {
        if (one.room !== at || one.inside !== inside) continue;
        if (one.to.room === undefined) return { x: one.to.x, z: one.to.z };
        if (!seen.has(one.to.room)) next.push(one.to.room);
        seen.add(one.to.room);
      }
    }
    edge = next;
  }
  return undefined;
}

/** From the browser: go through a door, from the side one stands at. */
export interface DoorRequest {
  type: 'through';
  door: string;
  side: 'a' | 'b';
}

export function readDoorRequest(value: unknown): DoorRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, door, side } = value as Record<string, unknown>;
  if (type !== 'through' || typeof door !== 'string' || door.length > 60) return undefined;
  return side === 'a' || side === 'b' ? { type, door, side } : undefined;
}

/** `away`: not before it, or a fish is on. `shut`: they have not done what opens it. */
export type DoorProblem = 'away' | 'shut' | 'trading';

/** From the room, which otherwise answers by saying where the player is now. */
export interface DoorMessage {
  type: 'refused';
  door: string;
  problem: DoorProblem;
}
