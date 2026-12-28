import type { DaftRules, DaftSize, DaftTask } from '@fishly/content';
import { ownOrder } from './own.ts';
import type { QuestRecord } from './quests.ts';

/**
 * Nuisance (task 5.105): where it is by the clock on the wall, what it wants of whom, and whether
 * that was done. The room decides by these rules; the page is told where it is and what it wants.
 */

/** The record of the times one made it laugh, among a player's quests. `count` only grows. */
export const DAFT_RECORD = 'nuisance';

/** One of its turns: which one since 1970, at which of its spots, and how long it stays yet. */
export interface DaftTurn {
  turn: number;
  /** Nothing while it is on its way. */
  spot?: number;
  /** Seconds until it goes, or until it is there. */
  left: number;
}

export function daftTurn({ every, stays, spots }: DaftRules, wall: number): DaftTurn {
  const at = wall / 1000;
  const turn = Math.floor(at / every);
  const into = at - turn * every;
  return into < stays
    ? { turn, spot: turn % spots.length, left: stays - into }
    : { turn, left: every - into };
}

/** What it wants of somebody on a turn, in its order: other things of everybody, and never one twice. */
export const daftTasks = (rules: DaftRules, seed: number, turn: number, size: DaftSize) =>
  ownOrder(seed, `daft ${turn}`, rules.tasks).slice(0, rules.asks[size].tasks);

/** What is known of the task that somebody is at. */
export interface DaftWatch {
  /** Seconds since it was asked. */
  since: number;
  /** How far round they have gone, in radians, and where they were by the last look. */
  round: number;
  angle?: number;
  /** How far off they have been. */
  far: number;
  /** The emote they last did since it was asked. */
  did?: string;
}
export const newWatch = (): DaftWatch => ({ since: 0, round: 0, far: 0 });

/** Somebody before it, as the room has them. `facing` is in radians, `still` in seconds. */
export interface DaftCaller {
  x: number;
  z: number;
  facing: number;
  still: number;
}

/** Farther round than this from facing it is a back turned to it, in radians. */
const BACK_TURNED = (110 * Math.PI) / 180;
/** A round counts from a little short of all the way. */
const ALL_THE_WAY = 0.95;

const turned = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

/** Looks again after so many seconds. Changes what is known, and says whether the task is done. */
export function daftLook(
  { reach }: Pick<DaftRules, 'reach'>,
  task: DaftTask,
  watch: DaftWatch,
  spot: { x: number; z: number },
  who: DaftCaller,
  passed: number,
): boolean {
  watch.since += passed;
  const x = who.x - spot.x;
  const z = who.z - spot.z;
  const away = Math.hypot(x, z);
  const angle = Math.atan2(x, z);
  if (watch.angle !== undefined) watch.round += turned(angle - watch.angle);
  watch.angle = angle;
  watch.far = Math.max(watch.far, away);
  const near = away <= reach;
  // Standing about before one was asked does not count.
  const still = Math.min(who.still, watch.since);
  switch (task.by) {
    case 'emote':
      return near && watch.did === task.emote;
    case 'still':
      return near && still >= task.seconds;
    case 'back': {
      const off = Math.abs(turned(angle + Math.PI - who.facing));
      return near && off >= BACK_TURNED && still >= task.seconds;
    }
    case 'round':
      return Math.abs(watch.round) >= task.turns * 2 * Math.PI * ALL_THE_WAY;
    case 'off':
      return near && watch.far >= task.metres;
  }
}

// ------------------------------------------------------------ what is kept

export interface DaftKept {
  /** Times it was made to laugh to the end. */
  laughs: number;
  /** The last turn that was paid, and the day by the calendar with how many were paid on it. */
  turn: number;
  day: string;
  today: number;
}

export function readDaft(record?: Pick<QuestRecord, 'count' | 'found'>): DaftKept {
  const after = (what: string): string | undefined =>
    record?.found.find((one) => one.startsWith(what))?.slice(what.length);
  return {
    laughs: record?.count ?? 0,
    turn: Number(after('turn:') ?? -1),
    day: after('day:') ?? '',
    today: Number(after('today:') ?? 0),
  };
}

export const writeDaft = ({ turn, day, today }: DaftKept): string[] => [
  `turn:${turn}`,
  `day:${day}`,
  `today:${today}`,
];
