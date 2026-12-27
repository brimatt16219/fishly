import type { ChoirRules, Song, SongPool, Voice } from '@fishly/content';
import type { PoolStretch } from './playtest/whirl.ts';
import type { Pose } from './sail.ts';
import { inside } from './walk.ts';

/**
 * The song of the Sunken Choir (`ChoirRules`). There are two, by turns, and each fills
 * one side of the city and empties the other. Which is sung follows from the hour of the
 * sea, which the room and every page know, so it is the same for everybody.
 */
export interface SongNow {
  song: Song;
  /** Which song of the day it is, from 0. */
  verse: number;
  /** Hours since it began, and until the next. */
  since: number;
  left: number;
  /** How far the water has come across to its side, from 0 to 1. */
  share: number;
}

export function songAt({ song }: ChoirRules, hour: number): SongNow {
  const { every, changes } = song;
  const now = ((hour % 24) + 24) % 24;
  const verse = Math.floor(now / every);
  const since = now - verse * every;
  return {
    song: verse % 2 === 0 ? 'low' : 'high',
    verse,
    since,
    left: every - since,
    share: Math.min(1, since / changes),
  };
}

const other = (song: Song): Song => (song === 'low' ? 'high' : 'low');

/** How full the pools of a song are, from 0, which is dry, to 1. */
export const levelOf = (now: SongNow, song: Song): number =>
  song === now.song ? now.share : 1 - now.share;

/** From this much on it is water that takes a line. */
const FULL = 0.9;
export const isFull = (now: SongNow, song: Song, slack = 0): boolean =>
  levelOf(now, song) >= FULL - slack;

/** Whether one may still walk on the floor of what a song fills: up to where it lifts whoever stands there. */
export const isLow = (
  { song: { lifts, changes } }: ChoirRules,
  now: SongNow,
  song: Song,
  slack = 0,
): boolean => levelOf(now, song) <= lifts / changes + slack;

/**
 * Something that has the water of one room in its hand for a while, whatever is sung: great
 * Clamorne, in the Nave (`boss/naveWay.ts`). The pools of one song stay full, so that
 * whoever fishes there goes on, and it does as it likes with the others.
 */
export interface HeldWater {
  room: string;
  full: Song;
  /** How full the others are, from 0 to 1. */
  deep: number;
  /** How much of all this holds, from 0 to 1, against the song of the hour. */
  weight: number;
}

/** How full a pool is, from 0 to 1, with whatever holds it. */
export function levelIn(now: SongNow, { room, song }: SongPool, held?: HeldWater): number {
  const own = levelOf(now, song);
  if (held?.room !== room) return own;
  return own + ((song === held.full ? 1 : held.deep) - own) * held.weight;
}

export const isFullIn = (now: SongNow, pool: SongPool, held?: HeldWater, slack = 0): boolean =>
  levelIn(now, pool, held) >= FULL - slack;

export const isLowIn = (
  { song: { lifts, changes } }: ChoirRules,
  now: SongNow,
  pool: SongPool,
  held?: HeldWater,
  slack = 0,
): boolean => levelIn(now, pool, held) <= lifts / changes + slack;

/** The open ways of the map (`openWays`), with those over the floors of a held room put right. */
export function heldWays(
  rules: ChoirRules,
  open: string[],
  now: SongNow,
  held: HeldWater | undefined,
  slack = 0,
): string[] {
  if (!held) return open;
  const own = rules.song.pools.filter(({ room }) => room === held.room);
  const id = (pool: SongPool): string => `song-${pool.room}-${pool.pool}`;
  const isOpen = (pool: SongPool): boolean =>
    // Up to where it lifts whoever stands there, which it does itself.
    pool.song !== held.full && held.weight >= 1
      ? held.deep < 0.5
      : isLowIn(rules, now, pool, held, slack);
  const others = open.filter((way) => !own.some((pool) => id(pool) === way));
  return [...others, ...own.filter(isOpen).map(id)];
}

/** What a door or a way may ask of the song. `between`: the water moves, and everybody breathes in. */
export type SongWay = Song | 'between';

/** What holds now: a song once the floor of the other's halls lies dry. */
export function songWays(rules: ChoirRules, hour: number, slack = 0): SongWay[] {
  const now = songAt(rules, hour);
  const ways: SongWay[] = (['low', 'high'] as const).filter((song) =>
    isLow(rules, now, other(song), slack),
  );
  if (now.since < rules.song.changes * (1 + slack)) ways.push('between');
  return ways;
}

/** Whether a way over the floor of what `fills` it is open, by what holds now. */
export const isLaidDry = (ways: readonly SongWay[], fills: Song): boolean =>
  ways.includes(other(fills));

/** The pool of the song that a spot of the sea lies in. */
export const songPoolAt = (rules: ChoirRules, x: number, z: number): SongPool | undefined =>
  rules.song.pools.find(({ outline }) => inside(outline, x, z));

/** The voice that sings loudest now, one of the two whose pools are full. */
export function loudest(rules: ChoirRules, now: SongNow): Voice | undefined {
  const voices = rules.song.pools.flatMap(({ song, voice }) =>
    voice && song === now.song ? [voice] : [],
  );
  return voices[Math.floor(now.since / rules.song.loud.every) % Math.max(1, voices.length)];
}

/** The firm ground beside a pool that is nearest to a spot. */
export function liftOf({ lifts }: SongPool, x: number, z: number): { x: number; z: number } {
  const away = (spot: { x: number; z: number }): number => Math.hypot(spot.x - x, spot.z - z);
  const [first = { x, z }] = [...lifts].sort((a, b) => away(a) - away(b));
  return first;
}

/** Page to room: somebody at a helm near a whirlpool touched something so many seconds ago. */
export type ChoirRequest =
  | { type: 'here'; idle: number }
  /** The lamp that the draught has put out (`draught.ts`), by whoever stands at it. */
  | { type: 'light' };

export function readChoirRequest(value: unknown): ChoirRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, idle } = value as Record<string, unknown>;
  if (type === 'light') return { type };
  if (type !== 'here' || typeof idle !== 'number' || !(idle >= 0 && idle < 1e6)) return undefined;
  return { type, idle };
}

/** Room to page. Every `now` is the room's clock as it is sent, in seconds. */
export type ChoirMessage =
  /** The whirlpools, for whoever has come near them, and the boats that each lets be. */
  | {
      type: 'whirls';
      now: number;
      whirls: { id: string; stretches: readonly PoolStretch[]; free: readonly string[] }[];
    }
  | { type: 'drifts'; now: number; id: string; stretches: readonly PoolStretch[] }
  | { type: 'free'; now: number; id: string; boats: readonly string[] }
  /** A boat goes down from here, as `from` says from the middle. */
  | { type: 'taken'; now: number; id: string; boat: string; at: number; from: Pose }
  /** The player came down in a suit, or woke at the Spire without one. */
  | { type: 'landed'; suit: boolean }
  /** Which lamp of the Streets the draught has put out, and which one was just lit again. */
  | { type: 'draught'; out?: string; warm?: string }
  /** The player has lit it, and was paid. */
  | { type: 'relit'; coins: number; xp: number }
  /** The water has set the player down on firm ground. */
  | { type: 'lifted' }
  /** The boats in the cradles of the Dry Dock, by their kind, the latest first. */
  | { type: 'cradles'; boats: readonly string[] };
