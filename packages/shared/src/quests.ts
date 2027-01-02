import type {
  ActId,
  AreaId,
  FishSpecies,
  GatherPart,
  HiddenPlace,
  Puzzle,
  Quest,
  QuestStep,
  QuestTask,
  Rarity,
  RequestRules,
  SailCourse,
  StormDeed,
  TimeOfDay,
  Townsperson,
  Weather,
} from '@fishly/content';
import type { PuzzleAnswer } from '@fishly/content/secret';
import type { CourseMark } from './arches.ts';
import type { Finding } from './findings.ts';
import type { CaughtFish } from './messages.ts';
import type { CaseView } from './persuade.ts';
import { stream } from './random.ts';
import { isSuchFish, type SeenFish } from './says.ts';
import type { FishVariant } from './variants.ts';

/**
 * Quests: who may take one, what moves it on and when it is done; the puzzles
 * in the world; and the fish people ask for. The room decides by these, and
 * the page asks the same questions to know what to offer.
 */

/** Where a player is in a quest. */
export interface QuestRecord {
  quest: string;
  /** The step they are on. */
  step: number;
  /** Fish landed for this step. */
  count: number;
  /** The spots of this step already seen to, by id. For a puzzle, how it stands, for the room. */
  found: string[];
  done: boolean;
  /** When it was finished, in milliseconds since 1970. The room says so; nothing is decided by it. */
  doneAt?: number;
}

/** What a quest or a person looks at to say whether a player may begin. */
export interface QuestStanding {
  level: number;
  visited: readonly string[];
  records: readonly QuestRecord[];
  /** The rods they own, by id. The deed for one of those is not asked of them, and an exam only with it. */
  rods?: readonly string[];
}

export const newQuest = (quest: string): QuestRecord => ({
  quest,
  step: 0,
  count: 0,
  found: [],
  done: false,
});

const recordOf = (records: readonly QuestRecord[], id: string): QuestRecord | undefined =>
  records.find((record) => record.quest === id);

/** The step in hand, or nothing once the quest is done. */
export function stepOf(quest: Quest, record: QuestRecord): QuestStep | undefined {
  return record.done ? undefined : quest.steps[record.step];
}

/** Whether a player may take a quest now. */
export function mayTake(
  quest: Quest,
  { level, visited, records, rods = [] }: QuestStanding,
): boolean {
  // A crew deals out its own.
  if (quest.kind === 'job' || recordOf(records, quest.id)) return false;
  if (quest.opens !== undefined && rods.includes(quest.opens)) return false;
  if (quest.exams !== undefined && !rods.includes(quest.exams)) return false;
  const { needs } = quest;
  if (needs?.level !== undefined && level < needs.level) return false;
  if (needs?.visited !== undefined && !visited.includes(needs.visited)) return false;
  if (needs?.before !== undefined && recordOf(records, needs.before)) return false;
  return (needs?.quests ?? []).every((id) => recordOf(records, id)?.done);
}

/** The level a quest waits for, if that is all that keeps a player from taking it. */
export function closedUntil(quest: Quest, standing: QuestStanding): number | undefined {
  const level = quest.needs?.level;
  if (level === undefined || standing.level >= level) return undefined;
  return mayTake(quest, { ...standing, level }) ? level : undefined;
}

/** Whether a task takes something from the player that they would have to find again: fish or coins. */
const takes = (task: QuestTask): boolean =>
  task.by === 'bring' || (task.by === 'talk' && (task.coins ?? 0) > 0);

/** Whether a quest has come as far as a step of it, counted from 0, or is done. */
export function hasReached(
  records: Iterable<Pick<QuestRecord, 'quest' | 'step' | 'done'>>,
  quest: string,
  step: number,
): boolean {
  for (const record of records) {
    if (record.quest === quest) return record.done || record.step >= step;
  }
  return false;
}

/** Where somebody is for a player who has finished these quests. */
export function whereNow<P extends Pick<Townsperson, 'x' | 'y' | 'z' | 'turn' | 'later'>>(
  person: P,
  done: readonly string[],
): P {
  const { later } = person;
  if (!later || !done.includes(later.quest)) return person;
  const { x, y, z, turn } = later;
  return { ...person, x, y, z, turn };
}

/** Whether somebody is about, who comes only at some hours or in some weathers. Either will do. */
export function comesNow(
  { comes }: Pick<Townsperson, 'comes'>,
  { time, weather }: { time: TimeOfDay; weather: Weather | undefined },
): boolean {
  if (!comes) return true;
  return comes.time.includes(time) || (weather !== undefined && comes.weather.includes(weather));
}

/** The kinds of quest that may be given up. The tale of a place, and the long riddle, only wait. */
const GIVEN_UP_KINDS: ReadonlySet<Quest['kind']> = new Set([
  'errand',
  'chain',
  'deed',
  'exam',
  'job',
]);

/**
 * Whether a player may give a quest up, to begin it again another time. Not
 * once a step has taken something from them, which would be asked for twice,
 * nor once one has given them something that hangs on it (`keepsFrom`).
 */
export function mayGiveUp(quest: Quest, record: QuestRecord): boolean {
  if (record.done || quest.starts || !GIVEN_UP_KINDS.has(quest.kind)) return false;
  if (quest.keepsFrom !== undefined && record.step >= quest.keepsFrom) return false;
  return !quest.steps.slice(0, record.step + 1).some(({ task }, at) => {
    if (task.by !== 'gather') return at < record.step && takes(task);
    return task.parts.some(
      (part) => takes(part.task) && (at < record.step || isTicked(record, part)),
    );
  });
}

/** The spot of a `use` request that begins a quest, where that takes a press (`starts.use`). */
export const BEGINS = 'begins';

/** Whether a quest begins for somebody standing here now: by itself, or because they `used` what is there. */
export function startsHere(
  quest: Quest,
  at: { x: number; z: number; time: TimeOfDay; weather: Weather },
  used = false,
): boolean {
  const { starts } = quest;
  if (!starts || !holdsNow(starts, at) || used !== (starts.use !== undefined)) return false;
  return Math.hypot(at.x - starts.x, at.z - starts.z) <= starts.reach;
}

/** Between the id of a part and how many it has: only for one that is counted. */
const COUNTED = ':';

/** How many a part of a `gather` step has so far. */
function countOf(record: Pick<QuestRecord, 'found'>, part: GatherPart): number {
  const start = `${part.id}${COUNTED}`;
  const kept = record.found.find((word) => word.startsWith(start));
  return kept ? Number(kept.slice(start.length)) || 0 : 0;
}

/** Whether a part of a `gather` step is ticked off. */
export const isTicked = (record: Pick<QuestRecord, 'found'>, part: GatherPart): boolean =>
  record.found.includes(part.id);

/** What there is to do in a step: the task itself, or each part of a `gather` that is still open. */
export interface ToDo {
  task: QuestTask;
  /** Where that stands, as if it were a step by itself. */
  record: QuestRecord;
  part?: GatherPart;
}

export function toDo(step: QuestStep, record: QuestRecord): ToDo[] {
  const { task } = step;
  if (task.by !== 'gather') return [{ task, record }];
  return task.parts
    .filter((part) => !isTicked(record, part))
    .map((part) => ({
      task: part.task,
      part,
      record: { ...record, count: countOf(record, part), found: [] },
    }));
}

/** When a wait began, in milliseconds since 1970, or nothing before the room has looked. */
const waitsSince = (record: QuestRecord): number | undefined => {
  const since = Number(record.found[0]);
  return Number.isFinite(since) && since > 0 ? since : undefined;
};

/** Milliseconds until a wait is over, by the room's clock. `day` is how long one of the game's days is. */
export function waitLeft(
  task: Extract<QuestTask, { by: 'wait' }>,
  record: QuestRecord,
  { now, day }: { now: number; day: number },
): number {
  return Math.max(0, (waitsSince(record) ?? now) + task.days * day - now);
}

/** How far a step has come, and out of how many: 0 of 1 for one that is not counted. */
export function stepCount(
  task: QuestTask,
  record: QuestRecord,
  held = 0,
): { have: number; need: number } {
  switch (task.by) {
    case 'gather':
      return {
        have: task.parts.filter((part) => isTicked(record, part)).length,
        need: task.parts.length,
      };
    case 'net':
    case 'shelter':
    case 'storm':
    case 'song':
    case 'ring':
    case 'act':
    case 'dive':
    case 'catch':
      return { have: Math.min(record.count, task.count), need: task.count };
    case 'bring':
      return { have: Math.min(held, task.count), need: task.count };
    case 'find':
      return {
        have: task.spots.filter(({ id }) => record.found.includes(id)).length,
        need: task.enough ?? task.spots.length,
      };
    case 'snatch':
      return { have: Math.min(record.found.length, task.count), need: task.count };
    default:
      return { have: 0, need: 1 };
  }
}

/** The goal line for a step, with how far it has come when it is counted. */
export function questGoal(step: QuestStep, record: QuestRecord, held = 0): string {
  if (record.found.includes(ABOARD)) {
    if (step.task.by === 'ride') return step.task.aboard;
    if (step.task.by === 'lead') return step.task.along;
  }
  const { have, need } = stepCount(step.task, record, held);
  return need > 1 ? `${step.goal} ${have}/${need}` : step.goal;
}

/** The water and the conditions a fish was landed in, and the rod it came in on. */
export interface LandedIn {
  rod?: string;
  area: AreaId;
  habitat: string;
  time: TimeOfDay;
  weather: Weather;
}

/** Something the room saw a player do. `bell` is how many seconds ago the spirit bell was rung, while it rings. */
export type QuestEvent =
  | { type: 'landed'; fish: CaughtFish; water: LandedIn }
  /** Standing somewhere, or aboard a boat there. */
  | {
      type: 'at';
      x: number;
      z: number;
      time: TimeOfDay;
      weather: Weather;
      bell?: number;
      /** Aboard a boat. */
      afloat?: boolean;
      /** For how many seconds they have kept still. */
      still?: number;
      /** The rain of Swelter falls. */
      wet?: boolean;
      /** How many rains they have let back in at its temple. */
      rains?: number;
      /** On how many evenings they have stood in the ring of Old Daylight. */
      evenings?: number;
      /** How many tired animals lie in their Lie-Down (`shelter.ts`). */
      lodgers?: number;
    }
  /** Seeing to one of the spots, standing at it. */
  | { type: 'used'; spot: string; time?: TimeOfDay; weather?: Weather; bell?: number }
  | { type: 'solved'; puzzle: string }
  /** A line was thrown and came down here. */
  | { type: 'posted'; x: number; z: number }
  /** So many moths in one swing of a net. */
  | { type: 'netted'; count: number }
  /** The diving bird brought up a fish. */
  | { type: 'dived' }
  /** Sailing the course through the Whistling Arches, and how good the time was for the boat. */
  | { type: 'sailed'; mark?: CourseMark; course?: SailCourse }
  /** There as the giant of Emberjaw was sung back to sleep. */
  | { type: 'lulled' }
  /** A whole round of the old lamps of Lanternquay. */
  | { type: 'lampsLit' }
  /** A pour carried from the highest shelf of Swelter into its Basin by one hand alone, and how many jugs it was. */
  | { type: 'poured'; water: number }
  /** The ring of Old Daylight breathed with the player in the thirteenth place, on so many evenings by now. */
  | { type: 'breathed'; evenings: number }
  /** Went beside the oldest beast of Old Daylight until it stood in the surf. */
  | { type: 'walkedOut' }
  /** They had a cloud on the loose line of the Dangles, and it let down what it had. */
  | { type: 'letDown' }
  /** Snatched something that hangs beside a line while the car went by (`line.ts`). */
  | { type: 'snatched'; hook: string }
  /** Did something at one of the places that come and go, so many times at once (`fleeting.ts`). */
  | { type: 'acted'; act: ActId; count: number }
  /** The song of the Sunken Choir changed while the player stood in this room. */
  | { type: 'songChanged'; room: string }
  /** Something done about the storm of the Stormcrown Isles, once. */
  | { type: 'storm'; what: StormDeed }
  /** Talking to somebody, or handing over what they asked for. */
  | { type: 'told'; person: string; bell?: number }
  /** Somebody got into the player's boat, or is not aboard any more (`rides.ts`). */
  | { type: 'rode'; person: string; on: boolean }
  /** Something small comes along at the player's heel, or has got wet and gone back (`leads.ts`). */
  | { type: 'led'; on: boolean }
  /** The player's boat lies still here with somebody aboard. */
  | { type: 'setDown'; person: string; x: number; z: number; bell?: number }
  /** Showing somebody a fish of one's own. */
  | { type: 'shown'; person: string; fish: SeenFish }
  /** Waving, bowing and the like, on the spot. */
  | {
      type: 'did';
      emote: string;
      x: number;
      z: number;
      time: TimeOfDay;
      weather: Weather;
    }
  /** Talked somebody round, or named whoever it was. The room has judged it (`persuade.ts`). */
  | { type: 'persuaded'; person: string }
  /** A paper fish brought in under the rule of its trial. The room has played it again (`trial.ts`). */
  | { type: 'passed'; person: string }
  /** Time going by, here or away: the room's clock, and how long one of the game's days is, in milliseconds. */
  | { type: 'clock'; now: number; day: number };

export interface FishRules {
  fish: readonly FishSpecies[];
  rarities: readonly Rarity[];
}

/** Whether it is one of the hours and one of the weathers a step asks for, where it asks for any. */
export function holdsNow(
  { time, weather }: { time?: readonly TimeOfDay[]; weather?: readonly Weather[] },
  now: { time?: TimeOfDay; weather?: Weather },
): boolean {
  if (time && !(now.time && time.includes(now.time))) return false;
  return !weather || (now.weather !== undefined && weather.includes(now.weather));
}

/** Whether the spirit bell rings, and has for long enough, where a step asks for that, or is still. */
export function bellHolds(task: QuestTask, since: number | undefined): boolean {
  if (task.by === 'find' && task.still && since !== undefined) return false;
  const from = 'bell' in task ? task.bell : undefined;
  return from === undefined || (since !== undefined && since >= from);
}

/** Whether a landed fish is one that a task asks for. A board of jobs asks the same (`jobs.ts`). */
export function counts(
  task: Omit<Extract<QuestTask, { by: 'catch' }>, 'by' | 'count'>,
  fish: CaughtFish,
  water: LandedIn,
  rules: FishRules,
): boolean {
  if (task.fish !== undefined && task.fish !== fish.fishId) return false;
  if (task.area !== undefined && task.area !== water.area) return false;
  if (task.habitat !== undefined && task.habitat !== water.habitat) return false;
  if (!holdsNow(task, water)) return false;
  if (task.clean && !fish.clean) return false;
  if (task.rod !== undefined && task.rod !== water.rod) return false;
  if (task.rarity === undefined) return true;
  const rank = (id: string | undefined): number => rules.rarities.findIndex((one) => one.id === id);
  const species = rules.fish.find((one) => one.id === fish.fishId);
  return rank(species?.rarity) >= rank(task.rarity);
}

/** In `found` of a step `ride`: they are in the boat. Of a step `lead`: it comes along. */
export const ABOARD = 'aboard';

/** What is left of a task after something the player did: nothing, or how far it has come. */
type After = 'done' | Pick<QuestRecord, 'count' | 'found'>;

/** What something the player did makes of one task, or nothing if it made no difference. */
function taskAfter(
  task: QuestTask,
  { count, found }: Pick<QuestRecord, 'count' | 'found'>,
  event: QuestEvent,
  rules: FishRules,
): After | undefined {
  const hasBell =
    event.type === 'at' ||
    event.type === 'used' ||
    event.type === 'told' ||
    event.type === 'setDown';
  if (hasBell && !bellHolds(task, event.bell)) return undefined;
  const isNear = (at: { x: number; z: number }, x: number, z: number, reach: number): boolean =>
    Math.hypot(at.x - x, at.z - z) <= reach;
  const counted = (more: number, need: number): After =>
    count + more >= need ? 'done' : { count: count + more, found };
  switch (task.by) {
    case 'talk':
    case 'bring':
      return event.type === 'told' && event.person === task.person ? 'done' : undefined;
    case 'show':
      return event.type === 'shown' &&
        event.person === task.person &&
        isSuchFish(task.wants, event.fish, rules)
        ? 'done'
        : undefined;
    case 'persuade':
      return event.type === 'persuaded' && event.person === task.person ? 'done' : undefined;
    case 'trial':
      return event.type === 'passed' && event.person === task.person ? 'done' : undefined;
    case 'catch':
      if (event.type !== 'landed' || !counts(task, event.fish, event.water, rules)) {
        return undefined;
      }
      return counted(1, task.count);
    case 'find': {
      if (event.type !== 'used' || found.includes(event.spot)) return undefined;
      if (!task.spots.some(({ id }) => id === event.spot)) return undefined;
      if (!holdsNow(task, event)) return undefined;
      if (task.inOrder && task.spots[found.length]?.id !== event.spot) {
        // Out of its turn. The first of them may be a new beginning.
        const again = task.spots[0]?.id === event.spot ? [event.spot] : [];
        return { count, found: again };
      }
      const now = [...found, event.spot];
      return now.length >= (task.enough ?? task.spots.length) ? 'done' : { count, found: now };
    }
    case 'visit':
      if (event.type !== 'at') return undefined;
      if ((task.afloat ?? false) !== (event.afloat ?? false)) return undefined;
      if (task.dry && event.wet) return undefined;
      if (!isNear(event, task.x, task.z, task.reach)) return undefined;
      return holdsNow(task, event) ? 'done' : undefined;
    case 'still':
      if (event.type !== 'at' || event.afloat || (event.still ?? 0) < task.seconds) {
        return undefined;
      }
      if (!isNear(event, task.x, task.z, task.reach)) return undefined;
      return holdsNow(task, event) ? 'done' : undefined;
    case 'emote':
      if (event.type !== 'did' || event.emote !== task.emote) return undefined;
      if (!isNear(event, task.x, task.z, task.reach)) return undefined;
      return holdsNow(task, event) ? 'done' : undefined;
    case 'wait': {
      if (event.type !== 'clock') return undefined;
      const since = Number(found[0]);
      // The first look at the clock is when it begins.
      if (!(since > 0)) return { count, found: [String(event.now)] };
      return event.now - since >= task.days * event.day ? 'done' : undefined;
    }
    case 'ride':
      if (event.type === 'rode' && event.person === task.person) {
        return found.includes(ABOARD) === event.on
          ? undefined
          : { count, found: event.on ? [ABOARD] : [] };
      }
      if (event.type !== 'setDown' || event.person !== task.person) return undefined;
      if (!found.includes(ABOARD)) return undefined;
      return isNear(event, task.to.x, task.to.z, task.to.reach) ? 'done' : undefined;
    case 'lead': {
      const isLed = found.includes(ABOARD);
      if (event.type === 'led') {
        return isLed === event.on ? undefined : { count, found: event.on ? [ABOARD] : [] };
      }
      if (event.type !== 'at' || event.afloat || !isLed) return undefined;
      return isNear(event, task.to.x, task.to.z, task.to.reach) ? 'done' : undefined;
    }
    case 'shelter': {
      if (event.type !== 'at') return undefined;
      const { lodgers = 0 } = event;
      if (lodgers >= task.count) return 'done';
      return lodgers > count ? { count: lodgers, found } : undefined;
    }
    case 'post':
      if (event.type !== 'posted' || !isNear(event, task.x, task.z, task.reach)) return undefined;
      return 'done';
    case 'net':
      return event.type === 'netted' ? counted(event.count, task.count) : undefined;
    case 'dive':
      return event.type === 'dived' ? counted(1, task.count) : undefined;
    case 'solve':
      return event.type === 'solved' && event.puzzle === task.puzzle ? 'done' : undefined;
    case 'sail': {
      if (event.type !== 'sailed' || event.course !== task.course) return undefined;
      const { within } = task;
      return !within || event.mark === 'swift' || event.mark === within ? 'done' : undefined;
    }
    case 'lull':
      return event.type === 'lulled' ? 'done' : undefined;
    case 'lamps':
      return event.type === 'lampsLit' ? 'done' : undefined;
    case 'rains':
      return event.type === 'at' && (event.rains ?? 0) >= task.count ? 'done' : undefined;
    case 'storm':
      return event.type === 'storm' && event.what === task.what
        ? counted(1, task.count)
        : undefined;
    case 'song':
      return event.type === 'songChanged' && event.room === task.room
        ? counted(1, task.count)
        : undefined;
    case 'pour':
      return event.type === 'poured' && event.water >= task.water ? 'done' : undefined;
    case 'ring': {
      if (!task.ever) return event.type === 'breathed' ? counted(1, task.count) : undefined;
      if (event.type !== 'breathed' && event.type !== 'at') return undefined;
      const { evenings = 0 } = event;
      if (evenings >= task.count) return 'done';
      return evenings > count ? { count: evenings, found } : undefined;
    }
    case 'walk':
      return event.type === 'walkedOut' ? 'done' : undefined;
    case 'act':
      return event.type === 'acted' && event.act === task.act
        ? counted(event.count, task.count)
        : undefined;
    case 'cloud':
      return event.type === 'letDown' ? 'done' : undefined;
    case 'snatch': {
      if (event.type !== 'snatched' || found.includes(event.hook)) return undefined;
      const now = [...found, event.hook];
      return now.length >= task.count ? 'done' : { count, found: now };
    }
    case 'gather': {
      let left = found;
      for (const part of task.parts) {
        if (found.includes(part.id)) continue;
        const had = countOf({ found }, part);
        const after = taskAfter(part.task, { count: had, found: [] }, event, rules);
        if (!after) continue;
        left = left.filter((word) => !word.startsWith(`${part.id}${COUNTED}`));
        left.push(after === 'done' ? part.id : `${part.id}${COUNTED}${after.count}`);
      }
      if (left === found) return undefined;
      return task.parts.every(({ id }) => left.includes(id)) ? 'done' : { count, found: left };
    }
  }
}

/**
 * Where a quest stands after something the player did, or nothing if it made
 * no difference. A step done begins the next; the last one ends the quest.
 */
export function questAfter(
  quest: Quest,
  record: QuestRecord,
  event: QuestEvent,
  rules: FishRules,
): QuestRecord | undefined {
  const task = stepOf(quest, record)?.task;
  const after = task && taskAfter(task, record, event, rules);
  if (!after) return undefined;
  if (after !== 'done') return { ...record, ...after };
  const step = record.step + 1;
  return { quest: quest.id, step, count: 0, found: [], done: step >= quest.steps.length };
}

/**
 * Hidden places found are kept as one more quest, which has no end: more
 * places may be added to it. Its `found` are their ids.
 */
export const PLACES_RECORD = 'hidden-places';

/** Whether there is anything to a hidden place at this hour. */
export const placeIsOpen = ({ hours }: Pick<HiddenPlace, 'hours'>, hour: number): boolean =>
  !hours || (hour >= hours.from && hour < hours.to);

/**
 * Whom a player has talked to is kept in the same way: `found` has each
 * person's id and the day it last was (`dayOf` in `guild.ts`), and `count` how many fish have got away.
 * It is for what people say, and for nothing else (`says.ts`).
 */
export const PEOPLE_RECORD = 'people-met';

/**
 * The places, rods and pages a player has had XP for (`findings.ts`), kept in
 * the same way: `found` has each of them, and `count` how many there are.
 */
export const FINDINGS_RECORD = 'findings';
/** The day kept for somebody known from before anybody counted. */
export const LONG_KNOWN = 0;

/** The day each person was last talked to, from what the record keeps. */
export function peopleMet(found: readonly string[]): Map<string, number> {
  return new Map(
    found.flatMap((word) => {
      const at = word.lastIndexOf(COUNTED);
      const day = Number(word.slice(at + 1));
      return at > 0 && Number.isInteger(day) && day >= 0 ? [[word.slice(0, at), day] as const] : [];
    }),
  );
}

/** What there is to say to somebody about quests, the most pressing first. */
export type QuestMatter =
  /**
   * A step that ends with them, or a `part` of one. A `bring` step may still lack fish.
   * `task` is what is between them, and `record` where that stands.
   */
  | {
      about: 'tell';
      quest: Quest;
      step: QuestStep;
      record: QuestRecord;
      task: WithPerson;
      part?: GatherPart;
    }
  | { about: 'offer'; quest: Quest }
  /** Under way for them: they say what they are waiting for. */
  | { about: 'waiting'; quest: Quest; step: QuestStep; record: QuestRecord };

/** The tasks that are done beside somebody. */
export type WithPerson = Extract<
  QuestTask,
  { by: 'talk' | 'bring' | 'show' | 'persuade' | 'trial' }
>;
export const isWithPerson = (task: QuestTask): task is WithPerson =>
  task.by === 'talk' ||
  task.by === 'bring' ||
  task.by === 'show' ||
  task.by === 'persuade' ||
  task.by === 'trial';

export function mattersWith(
  person: string,
  quests: readonly Quest[],
  standing: QuestStanding,
): QuestMatter[] {
  const matters: QuestMatter[] = [];
  for (const quest of quests) {
    const record = recordOf(standing.records, quest.id);
    if (!record) {
      if (quest.giver === person && !quest.starts && mayTake(quest, standing)) {
        matters.push({ about: 'offer', quest });
      }
      continue;
    }
    const step = stepOf(quest, record);
    if (!step) continue;
    const theirs = toDo(step, record).flatMap(({ task, part, record: stands }) =>
      isWithPerson(task) && task.person === person
        ? [{ about: 'tell' as const, quest, step, record: stands, task, ...(part && { part }) }]
        : [],
    );
    if (theirs.length > 0) matters.push(...theirs);
    else if (quest.giver === person) matters.push({ about: 'waiting', quest, step, record });
  }
  const order = ['tell', 'offer', 'waiting'];
  // Of what they offer, the deed for a rod comes first: whoever comes from its shop has come for that.
  // Then what goes on from a quest that is done. Somebody brings up only so much at a time.
  const sooner = ({ opens, needs }: Quest): number =>
    opens !== undefined ? 0.5 : needs?.quests ? 0.25 : 0;
  const rank = ({ about, quest }: QuestMatter): number =>
    order.indexOf(about) - (about === 'offer' ? sooner(quest) : 0);
  return matters.sort((a, b) => rank(a) - rank(b));
}

/**
 * The rods that finished quests give and a player has not got: a quest may have come to give
 * one after they had finished it. No rod is ever sold or given away, so none is owed twice.
 */
export const owedRods = (
  quests: readonly Pick<Quest, 'id' | 'prize'>[],
  done: readonly string[],
  owns: (rod: string) => boolean,
): string[] =>
  quests.flatMap(({ id, prize: { rod } }) =>
    rod !== undefined && done.includes(id) && !owns(rod) ? [rod] : [],
  );

/** The deed that a rod asks for beside its coins, if it asks for one. */
export const deedFor = (rodId: string, quests: readonly Quest[]): Quest | undefined =>
  quests.find(({ opens }) => opens === rodId);

/** The main rods that wear a gilded mark, by id: those whose exam is among the quests done. */
export const gildedRods = (quests: readonly Quest[], done: readonly string[]): string[] =>
  quests.flatMap(({ id, exams }) => (exams !== undefined && done.includes(id) ? exams : []));

// ---------------------------------------------------------------- puzzles

/** The ways a piece that turns can face. */
export const FACES = 8;

/**
 * A puzzle as one player has it. For one that turns, the way each piece
 * faces; for one played in order, the pieces struck so far.
 */
export type PuzzleState = readonly number[];

/** A puzzle nobody has touched. */
export function freshPuzzle(puzzle: Puzzle): PuzzleState {
  return puzzle.kind === 'turn' ? puzzle.pieces.map(({ turn = 0 }) => turn) : [];
}

/** A puzzle as it stays once solved. */
export function solvedPuzzle(puzzle: Puzzle, answer: PuzzleAnswer): PuzzleState {
  return puzzle.kind === 'turn' ? answer.pieces : puzzle.pieces.map((_, i) => i);
}

export interface Touched {
  state: PuzzleState;
  solved: boolean;
  /** Struck out of turn: every piece falls silent, and the tune begins again. */
  wrong?: true;
}

/** Touches a piece: turns it one on, or strikes it. */
export function touchPuzzle(
  puzzle: Puzzle,
  answer: PuzzleAnswer,
  state: PuzzleState,
  piece: number,
): Touched {
  if (puzzle.kind === 'turn') {
    const turned = state.map((face, i) => (i === piece ? (face + 1) % FACES : face));
    return { state: turned, solved: turned.every((face, i) => face === answer.pieces[i]) };
  }
  if (state.includes(piece)) return { state, solved: false };
  if (answer.pieces[state.length] !== piece) {
    return { state: [], solved: false, wrong: true };
  }
  const struck = [...state, piece];
  return { state: struck, solved: struck.length === answer.pieces.length };
}

/** The pieces that are as they should be: those facing the right way, or those struck. */
export function rightPieces(puzzle: Puzzle, answer: PuzzleAnswer, state: PuzzleState): number[] {
  if (puzzle.kind === 'order') return [...state];
  return puzzle.pieces.flatMap((_, i) => (state[i] === answer.pieces[i] ? i : []));
}

/** The pieces to show lit: the right ones, or for a puzzle that lights together none before all are. */
export function litPieces(puzzle: Puzzle, answer: PuzzleAnswer, state: PuzzleState): number[] {
  const right = rightPieces(puzzle, answer, state);
  return puzzle.together && right.length < puzzle.pieces.length ? [] : right;
}

// ---------------------------------------------------------------- requests

/** What one person has asked a player for. */
export interface RequestRecord {
  person: string;
  /** The fish they would like, any one of them. None until they are first asked. */
  wants: readonly string[];
  /** How many they have had. */
  done: number;
  /** When they said so, in milliseconds since 1970: a fish landed before that is not fresh. */
  since: number;
}

/** A fish somebody would like, with what it pays. */
export interface Wish {
  fish: string;
  coins: number;
  xp: number;
}

/** What somebody asks for as the page shows it. */
export interface RequestView {
  person: string;
  done: number;
  wants: readonly Wish[];
}

export const newRequest = (person: string): RequestRecord => ({
  person,
  wants: [],
  done: 0,
  since: 0,
});

/** The rarities somebody asks for once they have had so many. */
export function requestRarities(rules: RequestRules, done: number): readonly string[] {
  return rules.rungs.filter(({ from }) => done >= from).at(-1)?.rarities ?? [];
}

/** Whether a fish was landed since somebody said what they would like. */
export const isFresh = (
  { landedAt = 0 }: { landedAt?: number },
  { since }: Pick<RequestRecord, 'since'>,
): boolean => landedAt >= since;

/** The bait that comes with this delivery, the `done`-th, if any does. */
export function requestGift(
  rules: RequestRules,
  done: number,
): { id: string; count: number } | undefined {
  return done > 0 && done % rules.gift.every === 0 ? rules.gift.bait : undefined;
}

/**
 * The fish of a species to hand over, the lightest first. Favourites and
 * special fish are never taken, so nobody gives one up by mistake; nor is one
 * that somebody else caught, which counts for no quest.
 */
export function toHandOver<
  F extends { fishId: string; grams: number; favourite: boolean; catcher?: string } & FishVariant,
>(carried: Iterable<F>, fishId: string): F[] {
  return [...carried]
    .filter(
      (fish) =>
        fish.fishId === fishId &&
        !fish.favourite &&
        fish.catcher === undefined &&
        !fish.shiny &&
        !fish.blessed &&
        !fish.coat,
    )
    .sort((a, b) => a.grams - b.grams);
}

// ---------------------------------------------------------------- messages

/** From the browser. */
export type QuestRequest =
  | { type: 'take'; quest: string }
  /** Gives up a quest under way. It may be taken again, from its beginning. */
  | { type: 'giveUp'; quest: string }
  /** Talks to the person a step ends with, or a part of it, and hands over what they asked for. */
  | { type: 'tell'; quest: string; part?: string }
  /** Shows them a fish from the bag, by its item's id. They only look. */
  | { type: 'show'; quest: string; part?: string; item: string }
  /** Says something to somebody who has to be talked round, by the answer's id. */
  | { type: 'persuade'; quest: string; answer: string }
  /** Begins the trial of a quest, or one passed before, once more for nothing. How it ends comes with the fishing (`ServerMessage`). */
  | { type: 'try'; quest: string }
  /** Says hello: the room notes the day, for what they say the next time. */
  | { type: 'greet'; person: string }
  /** Takes what somebody gives once, by the gift's id. */
  | { type: 'gift'; gift: string }
  | { type: 'use'; quest: string; spot: string }
  /** Has somebody get into the player's boat, for the step `ride` in hand. */
  | { type: 'ride'; quest: string }
  /** Goes in front of something small, for the step `lead` in hand. */
  | { type: 'lead'; quest: string }
  | { type: 'touch'; puzzle: string; piece: number }
  /** Has the pieces of a puzzle play their tune, where that can be asked. */
  | { type: 'listen'; puzzle: string }
  /** Takes a way that a quest has opened. */
  | { type: 'passage'; passage: string }
  /** Sees to a hidden place by its button. */
  | { type: 'place'; place: string }
  /** Asks what somebody wants, hands it over, or says no to it. */
  | { type: 'request'; person: string }
  | { type: 'deliver'; person: string; fish: string };

/**
 * Why nothing came of it. `away`: too far from the person or the thing.
 * `fish`: not enough of the fish in the bag that may be given up. `rest`: they
 * want nothing for now. `bell`: it is there only while the spirit bell rings.
 * `light`: it wants the flame of the spirit lantern. `coins`: not enough of them.
 * `now`: it is there at another hour, or in other weather.
 * `other`: that is not the fish they meant.
 * `kept`: it cannot be given up, or not any more.
 * `unknown`: no such quest, or not at that step.
 */
export type QuestProblem =
  | 'away'
  | 'fish'
  | 'rest'
  | 'bell'
  | 'light'
  | 'coins'
  | 'now'
  | 'other'
  | 'kept'
  | 'unknown'
  /** It moves only while snow comes down. */
  | 'snow'
  /** The hatch of the Low Hold, for whoever has no key yet. */
  | 'locked'
  /** The hatch of the Bellows, for whoever has not half of the Caldera's page. */
  | 'page'
  /** A trade is open: nothing is given or paid until it is over. */
  | 'trading'
  /** An exam is taken with its own rod in hand. */
  | 'rod'
  /** The line is out. */
  | 'busy'
  /** Their boat does not lie at this landing. */
  | 'boat'
  /** Somebody else sits in their boat already. */
  | 'taken';

/** A puzzle as the page shows it. */
export interface PuzzleView {
  puzzle: string;
  state: PuzzleState;
  lit: readonly number[];
}

/** From the room. */
export type QuestMessage =
  /** Everything: on joining, and after each change. `now` is the room's clock, for `restUntil`. */
  | {
      type: 'quests';
      quests: QuestRecord[];
      requests: RequestView[];
      /** Hidden places found, by id. */
      places: string[];
      now: number;
      /** Whom they have talked to and on which day, and how many fish have got away: for what people say. */
      met?: string[];
      lost?: number;
      /** What people have given them that is given once, by id. */
      gifts?: string[];
    }
  /** Somebody gave the player something, for the only time. */
  | { type: 'gift'; gift: string; coins: number; bait?: { id: string; count: number } }
  /** The tune of a puzzle, piece by piece: this player's own. */
  | { type: 'tune'; puzzle: string; order: number[] }
  /** At a hidden place: found just now with what lay in it, or come back to by its button. */
  | {
      type: 'place';
      place: string;
      found: boolean;
      coins: number;
      xp: number;
      bait?: { id: string; count: number };
    }
  | ({ type: 'puzzle'; touched?: number; wrong?: true; solved?: true } & PuzzleView)
  /** A quest given up, as the player asked. */
  | { type: 'gaveUp'; quest: string }
  /** What came of something said to somebody who has to be talked round. Once they are, `step` or `done` follows. */
  | { type: 'persuaded'; quest: string; answer: string; as: 'on' | 'no' | 'won' }
  /** What there is to be seen of the cases a player is on, and what they have seen and heard. */
  | { type: 'cases'; cases: readonly CaseView[] }
  /** A step finished, with more to come, or one part of it. */
  | { type: 'step'; quest: string; part?: string }
  /** A quest finished, and what it paid. */
  | {
      type: 'done';
      quest: string;
      coins: number;
      xp: number;
      bait?: { id: string; count: number };
    }
  /** XP for finding things: a place, a rod or a page that is new to the player. */
  | { type: 'found'; found: Finding[] }
  | {
      type: 'paid';
      person: string;
      fish: string;
      coins: number;
      xp: number;
      bait?: { id: string; count: number };
    }
  | { type: 'refused'; problem: QuestProblem };

const ID = /^[a-z0-9-]{1,40}$/;

/** A request from a browser, or nothing if it is not one. */
export function readQuestRequest(value: unknown): QuestRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const {
    type,
    quest,
    spot,
    puzzle,
    piece,
    person,
    place,
    passage,
    part,
    item,
    answer,
    fish,
    gift,
  } = value as Record<string, unknown>;
  const isId = (id: unknown): id is string => typeof id === 'string' && ID.test(id);
  switch (type) {
    case 'take':
    case 'try':
    case 'ride':
    case 'lead':
    case 'giveUp':
      return isId(quest) ? { type, quest } : undefined;
    case 'tell':
      if (!isId(quest) || (part !== undefined && !isId(part))) return undefined;
      return { type, quest, ...(part !== undefined && { part }) };
    case 'show':
      if (!isId(quest) || !isId(item) || (part !== undefined && !isId(part))) return undefined;
      return { type, quest, item, ...(part !== undefined && { part }) };
    case 'persuade':
      return isId(quest) && isId(answer) ? { type, quest, answer } : undefined;
    case 'use':
      return isId(quest) && isId(spot) ? { type, quest, spot } : undefined;
    case 'touch':
      return isId(puzzle) && typeof piece === 'number' && Number.isInteger(piece) && piece >= 0
        ? { type, puzzle, piece }
        : undefined;
    case 'listen':
      return isId(puzzle) ? { type, puzzle } : undefined;
    case 'passage':
      return isId(passage) ? { type, passage } : undefined;
    case 'place':
      return isId(place) ? { type, place } : undefined;
    case 'greet':
    case 'request':
      return isId(person) ? { type, person } : undefined;
    case 'gift':
      return isId(gift) ? { type, gift } : undefined;
    case 'deliver':
      return isId(person) && isId(fish) ? { type, person, fish } : undefined;
    default:
      return undefined;
  }
}

/**
 * The order of a puzzle that is another one for each player: the same for one
 * player always, so that a break changes nothing, and of no use to anybody else.
 */
export function drawnOrder(owner: string, puzzle: string, pieces: number): number[] {
  let seed = 2166136261;
  for (const letter of `${owner} ${puzzle}`) {
    seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619) >>> 0;
  }
  const random = stream(seed, 'puzzle order');
  const order = Array.from({ length: pieces }, (_, i) => i);
  for (let i = pieces - 1; i > 0; i--) {
    const other = Math.floor(random() * (i + 1));
    [order[i], order[other]] = [order[other] ?? 0, order[i] ?? 0];
  }
  return order;
}
