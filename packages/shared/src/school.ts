import {
  type Area,
  type AreaId,
  LESSONS,
  type Lesson,
  type LessonId,
  type RarityId,
  type SchoolRules,
  type TimeOfDay,
  type Weather,
} from '@fishly/content';
import type { FishSecret } from '@fishly/content/secret';
import type { QuestRecord } from './quests.ts';
import { pick, type Random, stream } from './random.ts';

/**
 * The lessons of the castle school of Duskquill (task 5.143). The room makes each task from a seed
 * and looks at what comes back; the page only shows it and lets a hand try. A lesson costs nothing,
 * and may be tried as often as one likes.
 */

/** Kept as a quest without an end: which lessons are passed, and the day the telescope last paid. */
export const SCHOOL_RECORD = 'duskquill-school';

export interface School {
  passed: readonly LessonId[];
  /** Pictures joined at the telescope, which only grow, and the day of the last that paid. */
  nights: number;
  night?: string;
}

export function readSchool(record: Pick<QuestRecord, 'found' | 'count'> | undefined): School {
  const found = record?.found ?? [];
  const night = found.find((one) => one.startsWith('night:'))?.slice('night:'.length);
  return {
    passed: LESSONS.filter((id) => found.includes(id)),
    nights: record?.count ?? 0,
    ...(night && { night }),
  };
}

export const writeSchool = ({ passed, night }: School): string[] => [
  ...passed,
  ...(night ? [`night:${night}`] : []),
];

// ------------------------------------------------------------------ signs

/** The points of the board, three by three, from the top left. */
export const SIGN_SIDE = 3;
const spotOf = (point: number) => ({ x: point % SIGN_SIDE, y: Math.floor(point / SIGN_SIDE) });

/** Whether a hand goes from one point to another without passing over a third. */
function isClear(from: number, to: number): boolean {
  const [a, b] = [spotOf(from), spotOf(to)];
  const [dx, dy] = [Math.abs(a.x - b.x), Math.abs(a.y - b.y)];
  return !((dx === 2 && dy % 2 === 0) || (dy === 2 && dx % 2 === 0));
}

/** A sign of so many points, none of them twice. */
export function signOf(points: number, seed: number): number[] {
  const random = stream(seed, 'sign');
  const all = Array.from({ length: SIGN_SIDE * SIGN_SIDE }, (_, i) => i);
  // A walk that shuts itself in begins again. Most do not.
  for (let tries = 0; tries < 200; tries++) {
    const sign = [pick(random, all)];
    while (sign.length < points) {
      const last = sign.at(-1) as number;
      const next = all.filter((one) => !sign.includes(one) && isClear(last, one));
      if (next.length === 0) break;
      sign.push(pick(random, next));
    }
    if (sign.length === points) return sign;
  }
  return all.slice(0, points);
}

const same = (a: readonly number[], b: readonly number[]): boolean =>
  a.length === b.length && a.every((one, i) => one === b[i]);

// ------------------------------------------------------------------ the kettle

type Pour = SchoolRules['kettle']['pours'][number];

/** How hot it is after so many seconds on the fire, from 0 for cold to 1 for boiled over. */
export const heatAfter = ({ rate, quickens }: Pour, seconds: number): number =>
  seconds * rate + seconds * seconds * 0.5 * quickens;

/** Where it comes to rest once it was taken off after so many seconds. */
export const settlesAt = (pour: Pour, seconds: number): number =>
  heatAfter(pour, seconds) + pour.coasts;

export const isDone = (pour: Pour, seconds: number): boolean => {
  const heat = settlesAt(pour, seconds);
  return heat >= pour.band[0] && heat <= pour.band[1];
};

// ------------------------------------------------------------------ the stars

/** Places on the board of stars, from 0 to this on both sides. */
export const SKY_SIDE = 12;
export type Star = readonly [x: number, y: number];

export interface Sky {
  /** Everything that shines, in no order. */
  stars: readonly Star[];
  /** The picture as the book has it, in its order: turned some other way than up there. */
  picture: readonly Star[];
}

const QUARTERS = [0, 1, 2, 3] as const;
const turned = ([x, y]: Star, quarters: number): Star => {
  let at: Star = [x, y];
  for (let i = 0; i < quarters; i++) at = [SKY_SIDE - at[1], at[0]];
  return at;
};
const away = (a: Star, b: Star): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

function spread(random: Random, count: number, near: readonly Star[], gap: number): Star[] {
  const out: Star[] = [];
  for (let tries = 0; out.length < count && tries < 4000; tries++) {
    const at: Star = [Math.floor(random() * (SKY_SIDE + 1)), Math.floor(random() * (SKY_SIDE + 1))];
    if ([...near, ...out].every((one) => away(one, at) >= gap)) out.push(at);
  }
  return out;
}

/** A night, and which of its stars are the picture's, in order. The second half stays with the room. */
export function skyOf(points: number, others: number, seed: number): { sky: Sky; order: number[] } {
  const random = stream(seed, 'sky');
  const shape = spread(random, points, [], 3);
  // From each to the nearest that is left, so that the lines seldom cross.
  const picture: Star[] = [];
  let left = [...shape];
  while (left.length > 0) {
    const last = picture.at(-1);
    left = left.sort((a, b) => (last ? away(a, last) - away(b, last) : a[0] - b[0]));
    picture.push(left.shift() as Star);
  }
  const quarters = pick(random, QUARTERS);
  const up = picture.map((star) => turned(star, quarters));
  const all = [...up, ...spread(random, others, up, 1.8)];
  // By their places, so that a star's number says nothing.
  const stars = [...all].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  return { sky: { stars, picture }, order: up.map((star) => stars.indexOf(star)) };
}

/** A line may be drawn from either end. */
export const isJoined = (order: readonly number[], said: readonly number[]): boolean =>
  same(order, said) || same([...order].reverse(), said);

// ------------------------------------------------------------------ one lesson

/** What somebody is asked: all that the page may know. */
export type SchoolTask =
  | { by: 'sign'; points: readonly number[]; shows: number; back?: true }
  | { by: 'pour'; pour: number }
  | { by: 'sky'; sky: Sky };

/** What they answer with: points, stars, or seconds on the fire. */
export type SchoolAnswer = { path: readonly number[] } | { held: number };

export type LessonKind = LessonId | 'telescope';
/** One lesson under way. `check` stays with the room. */
export interface Lecture {
  lesson: LessonKind;
  round: number;
  of: number;
  misses: number;
  task: SchoolTask;
  check: (answer: SchoolAnswer) => boolean;
}

const roundsOf = (rules: SchoolRules, lesson: LessonKind): { rounds: number; misses: number } =>
  lesson === 'telescope'
    ? { rounds: rules.telescope.rounds, misses: 3 }
    : (rules.lessons.find(({ id }) => id === lesson) ?? { rounds: 1, misses: 1 });

/** The task of a round. A list that is shorter than the rounds stays at its last. */
export function taskOf(
  rules: SchoolRules,
  lesson: LessonKind,
  round: number,
  seed: number,
): Pick<Lecture, 'task' | 'check'> {
  const at = <T>(list: readonly T[]): T => list[Math.min(round, list.length - 1)] as T;
  if (lesson === 'kettle') {
    const pour = at(rules.kettle.pours);
    return {
      task: { by: 'pour', pour: rules.kettle.pours.indexOf(pour) },
      check: (answer) => 'held' in answer && isDone(pour, answer.held),
    };
  }
  if (lesson === 'stars' || lesson === 'telescope') {
    const { sky, order } = skyOf(at(rules.stars.points), rules.stars.others, seed);
    return {
      task: { by: 'sky', sky },
      check: (answer) => 'path' in answer && isJoined(order, answer.path),
    };
  }
  const { points, shows } = rules[lesson];
  const sign = signOf(at(points), seed);
  const isBack = lesson === 'unwritten';
  return {
    task: { by: 'sign', points: sign, shows: shows * sign.length, ...(isBack && { back: true }) },
    check: (answer) => 'path' in answer && same(isBack ? [...sign].reverse() : sign, answer.path),
  };
}

export function beginLesson(rules: SchoolRules, lesson: LessonKind, seed: number): Lecture {
  const { rounds } = roundsOf(rules, lesson);
  return { lesson, round: 0, of: rounds, misses: 0, ...taskOf(rules, lesson, 0, seed) };
}

/** What comes of an answer. After a wrong one the round has another task. */
export function answerLesson(
  rules: SchoolRules,
  now: Lecture,
  answer: SchoolAnswer,
  seed: number,
): { right: boolean; next: Lecture | 'passed' | 'over' } {
  const right = now.check(answer);
  const misses = now.misses + (right ? 0 : 1);
  if (misses >= roundsOf(rules, now.lesson).misses) return { right, next: 'over' };
  const round = now.round + (right ? 1 : 0);
  if (round >= now.of) return { right, next: 'passed' };
  return { right, next: { ...now, round, misses, ...taskOf(rules, now.lesson, round, seed) } };
}

/** No quest has so many steps: only one that is finished has come this far. */
export const DONE = Number.POSITIVE_INFINITY;

/** What stands before a lesson, if anything does. */
export function whyNoLesson(
  { needs }: Pick<Lesson, 'needs'>,
  player: { level: number; hasReached: (quest: string, from: number) => boolean },
): 'level' | 'quest' | undefined {
  if (needs?.quest && !player.hasReached(needs.quest.id, needs.quest.from ?? DONE)) return 'quest';
  return player.level < (needs?.level ?? 0) ? 'level' : undefined;
}

// ------------------------------------------------------------------ messages

export type SchoolRequest =
  | { type: 'begin'; lesson: LessonKind }
  | { type: 'answer'; path: number[] }
  /** Onto the fire, and off it again after so many seconds by the page's own clock. */
  | { type: 'light' }
  | { type: 'off'; held: number }
  | { type: 'leave' }
  /** Onto the Riding Book, and off it again while it has not left. */
  | { type: 'ride' }
  | { type: 'step off' };

export type SchoolProblem = 'away' | 'level' | 'quest' | 'lesson' | 'asleep' | 'busy' | 'today';

const isPath = (value: unknown): value is number[] =>
  Array.isArray(value) &&
  value.length <= 24 &&
  value.every((one) => Number.isInteger(one) && one >= 0 && one < 64);

/** A request from a browser, or nothing if it is not one. */
export function readSchoolRequest(value: unknown): SchoolRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, lesson, path, held } = value as Record<string, unknown>;
  switch (type) {
    case 'begin': {
      const which = [...LESSONS, 'telescope' as const].find((one) => one === lesson);
      return which && { type, lesson: which };
    }
    case 'answer':
      return isPath(path) ? { type, path: [...path] } : undefined;
    case 'off':
      return typeof held === 'number' && held >= 0 && held < 60 ? { type, held } : undefined;
    case 'light':
    case 'leave':
    case 'ride':
    case 'step off':
      return { type };
    default:
      return undefined;
  }
}

/** From the room, on the same channel as the stairs. */
/** Not which fish it is: only how rare, in which sea, and what it waits for. */
export interface StarTip {
  area: AreaId;
  rarity: RarityId;
  time?: readonly TimeOfDay[];
  weather?: readonly Weather[];
}

/** The fish that the stars know something about, for a player of this level. */
export function starTips(
  fish: readonly { id: string; area: AreaId; rarity: RarityId }[],
  secrets: Readonly<Record<string, Pick<FishSecret, 'prefers' | 'only'>>>,
  areas: readonly Pick<Area, 'id' | 'levels'>[],
  level: number,
): StarTip[] {
  const near = new Set(
    areas.filter(({ levels }) => levels && levels.from <= level).map(({ id }) => id),
  );
  return fish.flatMap(({ id, area, rarity }) => {
    const { only, prefers: { time, weather } = {} } = secrets[id] ?? {};
    if (only || !near.has(area) || !(rarity === 'epic' || rarity === 'legendary')) return [];
    if (!time && !weather) return [];
    return [{ area, rarity, ...(time && { time }), ...(weather && { weather }) }];
  });
}

export type SchoolMessage =
  /** They stand on the Riding Book, or are off it again; or why they are not. */
  | { type: 'aboard'; id: string }
  | { type: 'ashore'; at: 'low' | 'high' }
  | { type: 'waits'; problem: 'away' | 'fishing' | 'gone' | 'full' }
  /** What they have passed, and whether the telescope has paid today. */
  | { type: 'report'; passed: LessonId[]; paid: boolean }
  | {
      type: 'task';
      lesson: LessonKind;
      round: number;
      of: number;
      misses: number;
      task: SchoolTask;
    }
  | { type: 'marked'; right: boolean }
  /** `first`: a lesson passed for the first time, or a night that paid. */
  | {
      type: 'ended';
      lesson: LessonKind;
      passed: boolean;
      first?: true;
      /** What the telescope tells after a night that paid: when a rare fish comes, and where. */
      comes?: StarTip;
    }
  | { type: 'refused'; problem: SchoolProblem };
