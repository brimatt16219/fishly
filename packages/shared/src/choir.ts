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
export type ChoirRequest = { type: 'here'; idle: number };

export function readChoirRequest(value: unknown): ChoirRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, idle } = value as Record<string, unknown>;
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
  /** The water has set the player down on firm ground. */
  | { type: 'lifted' }
  /** The boats in the cradles of the Dry Dock, by their kind, the latest first. */
  | { type: 'cradles'; boats: readonly string[] };
