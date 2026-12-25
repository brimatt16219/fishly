import type { HuntPay, NightRules } from '@fishly/content';
import { createRandom } from './random.ts';

/**
 * What a page and the room say to each other about the Unquiet Night
 * (`packages/content/src/unquietNight.ts`), and the rules of it that both know.
 */

/** From the browser: lies down on the pillow, standing before it. One gets up by the lit window. */
export interface NightRequest {
  type: 'lie';
}

export type NightProblem =
  | 'away'
  | 'trading'
  | 'level'
  | 'few'
  /** Every room is taken. */
  | 'full'
  | 'off';

export type NightPhase =
  /** The first has lain down, and others may still. */
  | 'gathers'
  /** The next great fish is on its way. */
  | 'between'
  | 'fights'
  /** A watch is over, and the window stays lit for a while. */
  | 'rests'
  | 'ends';

export interface Sleeper {
  /** Their seat in the room. */
  id: string;
  flames: number;
}

/** From the room. */
export type NightMessage =
  /** How the night stands, for everybody in it, each time that changes. */
  | {
      type: 'state';
      phase: NightPhase;
      /** Seconds until the next phase, if the clock says when that is. */
      left: number;
      /** From 0. */
      watch: number;
      /** How many of the watch have been landed. */
      fish: number;
      sleepers: Sleeper[];
    }
  /** One of them is over: whether it was landed, and whether this player lost a flame by it. */
  | { type: 'fish'; won: boolean; lost: boolean; slept: boolean }
  /** They have slept through a watch. Nothing is paid the second time in a week. */
  | { type: 'watch'; watch: number; coins: number; xp: number }
  /** They are awake again, before the pillow. */
  | { type: 'woke'; why: 'flames' | 'left' | 'over' }
  | { type: 'refused'; problem: NightProblem; minutes?: number };

export function readNightRequest(value: unknown): NightRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  return (value as { type?: unknown }).type === 'lie' ? { type: 'lie' } : undefined;
}

/** Whether a record of a hunt is one of a watch, which is no great fish. */
export const isWatch = (hunt: string): boolean => hunt.startsWith('night-watch-');

/** What somebody has landed or beaten, as far as the pillow minds. */
export interface Landed {
  hunts: readonly { hunt: string; landings: number }[];
  bosses: readonly { boss: string; wins: number }[];
}

/** How many different great fish and bosses somebody has had. The watches are saved among them, and are none. */
export function differentGreat(had: Landed): number {
  const hunts = had.hunts.filter(({ hunt, landings }) => landings > 0 && !isWatch(hunt));
  return hunts.length + had.bosses.filter(({ wins }) => wins > 0).length;
}

/** Why somebody may not lie down, if they may not. */
export function nightProblem(
  rules: Pick<NightRules, 'level' | 'different'>,
  level: number,
  had: Landed,
): 'level' | 'few' | undefined {
  if (level < rules.level) return 'level';
  return differentGreat(had) < rules.different ? 'few' : undefined;
}

/**
 * The great fish of each watch of a week, by their places in a list that has the easiest
 * first. Everybody has the same in one week. The first watch is the easier one, and in each
 * they get harder; which of them come, and in which watch the ones in the middle do, is drawn.
 */
export function nightOrder(
  { watch, watches }: Pick<NightRules, 'watch' | 'watches'>,
  count: number,
  week: number,
): number[][] {
  const random = createRandom(week * 7919 + 17);
  const all = Array.from({ length: count }, (_, place) => ({ place, by: random() }));
  const some = [...all].sort((a, b) => a.by - b.by).slice(0, watch * watches.length);
  // A place up or down by so many: enough that no two weeks are alike.
  const order = some
    .map(({ place }) => ({ place, by: place + random() * watch }))
    .sort((a, b) => a.by - b.by);
  return watches.map((_, i) =>
    order
      .slice(i * watch, (i + 1) * watch)
      .map(({ place }) => place)
      .sort((a, b) => a - b),
  );
}

/** What a watch is paid with at a level. */
export function watchPay({ pays }: Pick<NightRules, 'pays'>, level: number): HuntPay {
  const [first] = pays;
  const due = pays.reduce((best, one) => (one.level <= level ? one : best), first);
  return { coins: due?.coins ?? 0, xp: due?.xp ?? 0 };
}

/** What a watch of some week is called where it is saved, so that it is paid once. */
export const watchName = (week: number): string => `week-${week}`;
