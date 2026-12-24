import type { NeckWay, PaneWidth, SkyWay, TrayWay } from '@fishly/content';
import type { IslesView } from './isles.ts';
import type { NeckView } from './neck.ts';
import type { PaneView } from './pane.ts';
import type { TrayView } from './tray.ts';

/** What a page may start with its clock, in development only: one of four plain tests. */
export interface PlaceChoice {
  tray?: TrayWay;
  neck?: NeckWay;
  isles?: SkyWay;
  /** The window of the submarine, so many metres across. */
  pane?: PaneWidth;
  /** With the lamp in hand, while a duck has the helm. */
  lamp?: true;
  /** Without the one who stands in for a second player. */
  alone?: true;
  /** Ends whichever runs. */
  boxes?: false;
}

/** Where somebody is: on what, and there. In the world, but on a head that moves, from its middle. */
export interface StandsAt {
  on: string;
  x: number;
  z: number;
  facing: number;
}

export interface Someone extends StandsAt {
  id: string;
}

/** Page to room. Every `t` is the page's guess at the room's clock, in seconds. */
export type PlaceRequest =
  | ({ type: 'at' } & StandsAt)
  /** The hand on a rope: from which step of the haul, and which of the page's own words on it this is. */
  | { type: 'grip'; haul: number; step: number; held: boolean; n: number }
  /** A tug at a post, or a hand laid on its line and taken off. */
  | { type: 'tug'; t: number }
  | { type: 'hold'; held: boolean }
  /** Steps on the head that waits. */
  | { type: 'up' }
  /** A line let down at a spot, and the press at a bite. */
  | { type: 'cast'; x: number; z: number }
  | { type: 'hook' }
  /** The submarine, and where the lamp points from the middle. */
  | { type: 'helm'; x: number; z: number; vx: number; vz: number }
  | { type: 'lamp'; x: number; z: number };

export type PlaceView = TrayView | NeckView | IslesView | PaneView;

/** What has just happened, for a sound and a word. */
export type PlaceNews =
  | { type: 'caught' | 'lost' | 'nothing' | 'tugged' | 'missed' | 'goes'; id?: string }
  | { type: 'found'; what: string }
  | { type: 'put'; at: StandsAt };

/** Room to page. Every one says what the room's clock is as it is sent. */
export type PlaceMessage = { now: number } & (
  | { type: 'view'; begins?: true; view: PlaceView }
  | { type: 'people'; people: readonly Someone[] }
  | { type: 'news'; news: PlaceNews }
  /** It cannot be started now, and why. */
  | { type: 'no'; words: string }
  | { type: 'over' }
);

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/** A request from a page, or nothing if it is not one. */
export function readPlaceRequest(value: unknown): PlaceRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, on, x, z, facing, vx, vz, haul, step, held, n, t } = value as Record<
    string,
    unknown
  >;
  switch (type) {
    case 'up':
    case 'hook':
      return { type };
    case 'hold':
      return typeof held === 'boolean' ? { type, held } : undefined;
    case 'tug':
      return isNumber(t) ? { type, t } : undefined;
    case 'cast':
    case 'lamp':
      return isNumber(x) && isNumber(z) ? { type, x, z } : undefined;
    case 'helm':
      return isNumber(x) && isNumber(z) && isNumber(vx) && isNumber(vz)
        ? { type, x, z, vx, vz }
        : undefined;
    case 'at':
      return typeof on === 'string' && isNumber(x) && isNumber(z) && isNumber(facing)
        ? { type, on: on.slice(0, 40), x, z, facing }
        : undefined;
    case 'grip':
      return isNumber(haul) && isNumber(step) && isNumber(n) && typeof held === 'boolean'
        ? { type, haul, step: Math.round(step), held, n }
        : undefined;
    default:
      return undefined;
  }
}

/** One test as the room runs it. A page draws what `view` says, with the same rules. */
export interface PlaceRun {
  /** Whether there is room for one more. */
  readonly hasRoom: boolean;
  join(id: string, now: number): void;
  leave(id: string, now: number): void;
  hear(id: string, request: PlaceRequest, now: number): void;
  /** Lets time go by, and gives what happened. Whoever it is for is in `to`; nobody named means all. */
  tick(now: number): readonly { news: PlaceNews; to?: string }[];
  /** Goes up whenever `view` would tell something new. */
  readonly version: number;
  view(): PlaceView;
  people(): readonly Someone[];
}

/** Who stands in for a second player. */
export const STAND_IN = 'stand-in';

export const smooth = (share: number): number => {
  const s = Math.max(0, Math.min(1, share));
  return s * s * (3 - 2 * s);
};
