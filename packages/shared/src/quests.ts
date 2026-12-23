import type {
  AreaId,
  FishSpecies,
  HiddenPlace,
  Puzzle,
  Quest,
  QuestStep,
  QuestTask,
  Rarity,
  RequestRules,
  TimeOfDay,
  Weather,
} from '@fishly/content';
import type { PuzzleAnswer } from '@fishly/content/secret';
import type { CourseMark } from './arches.ts';
import type { CaughtFish } from './messages.ts';
import { stream } from './random.ts';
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
}

/** What a quest or a person looks at to say whether a player may begin. */
export interface QuestStanding {
  level: number;
  visited: readonly string[];
  records: readonly QuestRecord[];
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
export function mayTake(quest: Quest, { level, visited, records }: QuestStanding): boolean {
  if (recordOf(records, quest.id)) return false;
  const { needs } = quest;
  if (needs?.level !== undefined && level < needs.level) return false;
  if (needs?.visited !== undefined && !visited.includes(needs.visited)) return false;
  return (needs?.quests ?? []).every((id) => recordOf(records, id)?.done);
}

/** Whether a quest begins by itself for somebody standing here now. */
export function startsHere(
  quest: Quest,
  at: { x: number; z: number; time: TimeOfDay; weather: Weather },
): boolean {
  const { starts } = quest;
  if (!starts || !holdsNow(starts, at)) return false;
  return Math.hypot(at.x - starts.x, at.z - starts.z) <= starts.reach;
}

/** How far a step has come, and out of how many: 0 of 1 for one that is not counted. */
export function stepCount(
  task: QuestTask,
  record: QuestRecord,
  held = 0,
): { have: number; need: number } {
  switch (task.by) {
    case 'net':
    case 'catch':
      return { have: Math.min(record.count, task.count), need: task.count };
    case 'bring':
      return { have: Math.min(held, task.count), need: task.count };
    case 'find':
      return {
        have: task.spots.filter(({ id }) => record.found.includes(id)).length,
        need: task.spots.length,
      };
    case 'visit':
      return { have: record.count, need: task.stays ?? 1 };
    default:
      return { have: 0, need: 1 };
  }
}

/** The goal line for a step, with how far it has come when it is counted. */
export function questGoal(step: QuestStep, record: QuestRecord, held = 0): string {
  const { have, need } = stepCount(step.task, record, held);
  return need > 1 ? `${step.goal} ${have}/${need}` : step.goal;
}

/** The water and the conditions a fish was landed in. */
export interface LandedIn {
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
      /** Said once a second, for steps that ask to stay a while. */
      second?: true;
    }
  /** Seeing to one of the spots, standing at it. */
  | { type: 'used'; spot: string; time?: TimeOfDay; weather?: Weather; bell?: number }
  | { type: 'solved'; puzzle: string }
  /** So many moths in one swing of a net. */
  | { type: 'netted'; count: number }
  /** Sailing the course through the Whistling Arches, and how good the time was for the boat. */
  | { type: 'sailed'; mark?: CourseMark }
  /** There as the giant of Emberjaw was sung back to sleep. */
  | { type: 'lulled' }
  /** A whole round of the old lamps of Lanternquay. */
  | { type: 'lampsLit' }
  /** Talking to somebody, or handing over what they asked for. */
  | { type: 'told'; person: string; bell?: number };

interface FishRules {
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

/** Whether the spirit bell rings, and has for long enough, where a step asks for that. */
export function bellHolds(task: QuestTask, since: number | undefined): boolean {
  const from = 'bell' in task ? task.bell : undefined;
  return from === undefined || (since !== undefined && since >= from);
}

function counts(
  task: Extract<QuestTask, { by: 'catch' }>,
  fish: CaughtFish,
  water: LandedIn,
  rules: FishRules,
): boolean {
  if (task.fish !== undefined && task.fish !== fish.fishId) return false;
  if (task.area !== undefined && task.area !== water.area) return false;
  if (task.habitat !== undefined && task.habitat !== water.habitat) return false;
  if (!holdsNow(task, water)) return false;
  if (task.clean && !fish.clean) return false;
  if (task.rarity === undefined) return true;
  const rank = (id: string | undefined): number => rules.rarities.findIndex((one) => one.id === id);
  const species = rules.fish.find((one) => one.id === fish.fishId);
  return rank(species?.rarity) >= rank(task.rarity);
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
  if (!task) return undefined;
  const next = (): QuestRecord => {
    const step = record.step + 1;
    return { quest: quest.id, step, count: 0, found: [], done: step >= quest.steps.length };
  };
  const hasBell = event.type === 'at' || event.type === 'used' || event.type === 'told';
  if (hasBell && !bellHolds(task, event.bell)) {
    return undefined;
  }
  switch (task.by) {
    case 'talk':
    case 'bring':
      return event.type === 'told' && event.person === task.person ? next() : undefined;
    case 'catch': {
      if (event.type !== 'landed' || !counts(task, event.fish, event.water, rules)) {
        return undefined;
      }
      const count = record.count + 1;
      return count >= task.count ? next() : { ...record, count };
    }
    case 'find': {
      if (event.type !== 'used' || record.found.includes(event.spot)) return undefined;
      if (!task.spots.some(({ id }) => id === event.spot)) return undefined;
      if (!holdsNow(task, event)) return undefined;
      if (task.inOrder && task.spots[record.found.length]?.id !== event.spot) {
        // Out of its turn. The first of them may be a new beginning.
        const again = task.spots[0]?.id === event.spot ? [event.spot] : [];
        return { ...record, found: again };
      }
      const found = [...record.found, event.spot];
      return found.length >= task.spots.length ? next() : { ...record, found };
    }
    case 'visit': {
      if (event.type !== 'at') return undefined;
      if ((task.afloat ?? false) !== (event.afloat ?? false)) return undefined;
      const there = Math.hypot(event.x - task.x, event.z - task.z) <= task.reach;
      if (task.stays === undefined) return there && holdsNow(task, event) ? next() : undefined;
      // Whoever walks off begins again.
      if (!there || !holdsNow(task, event)) {
        return record.count > 0 ? { ...record, count: 0 } : undefined;
      }
      if (!event.second) return undefined;
      const count = record.count + 1;
      return count >= task.stays ? next() : { ...record, count };
    }
    case 'net': {
      if (event.type !== 'netted') return undefined;
      const count = record.count + event.count;
      return count >= task.count ? next() : { ...record, count };
    }
    case 'solve':
      return event.type === 'solved' && event.puzzle === task.puzzle ? next() : undefined;
    case 'sail': {
      if (event.type !== 'sailed') return undefined;
      const { within } = task;
      const good = !within || event.mark === 'swift' || event.mark === within;
      return good ? next() : undefined;
    }
    case 'lull':
      return event.type === 'lulled' ? next() : undefined;
    case 'lamps':
      return event.type === 'lampsLit' ? next() : undefined;
  }
}

/**
 * Hidden places found are kept as one more quest, which has no end: more
 * places may be added to it. Its `found` are their ids.
 */
export const PLACES_RECORD = 'hidden-places';

/** Whether there is anything to a hidden place at this hour. */
export const placeIsOpen = ({ hours }: Pick<HiddenPlace, 'hours'>, hour: number): boolean =>
  !hours || (hour >= hours.from && hour < hours.to);

/** What there is to say to somebody about quests, the most pressing first. */
export type QuestMatter =
  /** A step that ends with them. A `bring` step may still lack fish. */
  | { about: 'tell'; quest: Quest; step: QuestStep; record: QuestRecord }
  | { about: 'offer'; quest: Quest }
  /** Under way for them: they say what they are waiting for. */
  | { about: 'waiting'; quest: Quest; step: QuestStep; record: QuestRecord };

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
    const { task } = step;
    if ((task.by === 'talk' || task.by === 'bring') && task.person === person) {
      matters.push({ about: 'tell', quest, step, record });
    } else if (quest.giver === person) {
      matters.push({ about: 'waiting', quest, step, record });
    }
  }
  const order = ['tell', 'offer', 'waiting'];
  return matters.sort((a, b) => order.indexOf(a.about) - order.indexOf(b.about));
}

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
  /** The fish they want now, or nothing. */
  fish: string | null;
  /** How many they have had. */
  done: number;
  /** When they ask again, in milliseconds since 1970. 0 for at once. */
  restUntil: number;
}

/** A request as the page shows it, with what it pays. */
export interface RequestView extends RequestRecord {
  coins: number;
  xp: number;
}

export const newRequest = (person: string): RequestRecord => ({
  person,
  fish: null,
  done: 0,
  restUntil: 0,
});

/** The rarities somebody asks for once they have had so many. */
export function requestRarities(rules: RequestRules, done: number): readonly string[] {
  return rules.rungs.filter(({ from }) => done >= from).at(-1)?.rarities ?? [];
}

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
  /** Talks to the person a step ends with, and hands over what they asked for. */
  | { type: 'tell'; quest: string }
  | { type: 'use'; quest: string; spot: string }
  | { type: 'touch'; puzzle: string; piece: number }
  /** Has the pieces of a puzzle play their tune, where that can be asked. */
  | { type: 'listen'; puzzle: string }
  /** Takes a way that a quest has opened. */
  | { type: 'passage'; passage: string }
  /** Sees to a hidden place by its button. */
  | { type: 'place'; place: string }
  /** Asks what somebody wants, hands it over, or says no to it. */
  | { type: 'request'; person: string }
  | { type: 'deliver'; person: string }
  | { type: 'pass'; person: string };

/**
 * Why nothing came of it. `away`: too far from the person or the thing.
 * `fish`: not enough of the fish in the bag that may be given up. `rest`: they
 * want nothing for now. `bell`: it is there only while the spirit bell rings.
 * `light`: it wants the flame of the spirit lantern. `coins`: not enough of them.
 * `now`: it is there at another hour, or in other weather.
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
  | 'unknown'
  /** It moves only while snow comes down. */
  | 'snow'
  /** The hatch of the Low Hold, for whoever has no key yet. */
  | 'locked'
  /** The hatch of the Bellows, for whoever has not half of the Caldera's page. */
  | 'page'
  /** A trade is open: nothing is given or paid until it is over. */
  | 'trading';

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
    }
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
  /** A step finished, with more to come. */
  | { type: 'step'; quest: string }
  /** A quest finished, and what it paid. */
  | {
      type: 'done';
      quest: string;
      coins: number;
      xp: number;
      bait?: { id: string; count: number };
    }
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
  const { type, quest, spot, puzzle, piece, person, place, passage } = value as Record<
    string,
    unknown
  >;
  const isId = (id: unknown): id is string => typeof id === 'string' && ID.test(id);
  switch (type) {
    case 'take':
    case 'tell':
      return isId(quest) ? { type, quest } : undefined;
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
    case 'request':
    case 'deliver':
    case 'pass':
      return isId(person) ? { type, person } : undefined;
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
