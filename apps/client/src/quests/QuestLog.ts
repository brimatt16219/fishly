import {
  type ActId,
  ARCHES,
  CASES,
  DANGLES,
  DAYLIGHT,
  FISH,
  type HiddenPlace,
  INSIDE_ROOMS,
  LAMP_ROUND,
  LONG_WAY_DOWN,
  laterLine,
  MOTHS,
  NINEPENNY_LINE,
  ONCE_GIFTS,
  type OnceGift,
  POUR,
  type Puzzle,
  QUESTS,
  type Quest,
  type QuestSight,
  type QuestSpot,
  type QuestStep,
  type QuestTask,
  RAIN_IDS,
  RARITIES,
  type RainId,
  type RequestRules,
  type SailCourse,
  SLEEPER,
  type StormDeed,
  SWELTER,
  type TimeOfDay,
  type Townsperson,
  type TrialTask,
  type Weather,
  WORLD_RULES,
} from '@fishly/content';
import {
  ABOARD,
  type BagFish,
  bellHolds,
  type CaseView,
  closedUntil,
  dayOf,
  freshPuzzle,
  holdsNow,
  isSuchFish,
  isTicked,
  LEAD_REACH,
  mattersWith,
  mayGiveUp,
  mayHaveGift,
  mayTake,
  type PuzzleView,
  peopleMet,
  type QuestMatter,
  type QuestMessage,
  type QuestRecord,
  type QuestStanding,
  questGoal,
  type RequestView,
  RIDE_REACH,
  ridesNow,
  stepCount,
  stepOf,
  type ToDo,
  toDo,
  toHandOver,
  waitLeft,
} from '@fishly/shared';
import { weighSpot } from '../smallPlaces/enough';
import { actSpot, sheetSpot } from '../smallPlaces/fleeting';
import { buildSpot } from '../smallPlaces/halfMade';
import { bookSpot } from '../smallPlaces/lending';
import { undertowSpot } from '../smallPlaces/undertow';

/** Something a quest has a player see to at one spot, or what is left there afterwards. */
export interface QuestThing {
  /** The same from call to call: quest id, a slash, spot id. */
  key: string;
  quest: string;
  spot: QuestSpot;
  reach: number;
  /** The words on the button beside it. */
  label: string;
  /** The model standing there now, or undefined where there is only the ground to look at. */
  model: string | undefined;
  /** Which version of it. */
  variant?: number;
  /** How large, where 1 is as built. */
  scale?: number;
  /** Still to be seen to: it glints, and it can be used. False for what stays behind afterwards. */
  open: boolean;
  /** A rod upright in its stand, for whoever may have it one day: it glints, and that is all. */
  onShow?: true;
  /** Degrees by which it leans over the way it is turned. */
  lean?: number;
}

/** One piece of a puzzle, as this player has it. */
export interface QuestPiece {
  puzzle: Puzzle;
  index: number;
  spot: QuestSpot;
  /** Which way it faces, in eighths of a turn from +z towards +x (0 for pieces that do not turn). */
  facing: number;
  /** Right, or struck: drawn with its second version. */
  lit: boolean;
  /** The player has been asked to solve it, so it can be touched. */
  open: boolean;
}

/** A quest with a step still to do. */
export interface UnderWay {
  quest: Quest;
  record: QuestRecord;
  step: QuestStep;
  /** The goal line with its count, such as "Bring Petra 6 Dock Sprats 2/6". */
  goal: string;
  followed: boolean;
  /** The parts of a step that may be done in any order, each ticked off or not. */
  parts: readonly { goal: string; ticked: boolean }[];
  /** Such as how long is still to wait. */
  note?: string;
  /** Whether the player may give it up now, to begin it again another time. */
  mayGiveUp: boolean;
}

/** The sign over a townsperson: a quest to offer, somebody waiting for you, or a fish they want that you have. */
export type GiverMark = 'offer' | 'tell' | 'wanted';

/** What has just happened, by the room's new list: each is worth a sound, and what was seen to a burst. */
export interface QuestNews {
  /** Quests taken since the list before. */
  taken: Quest[];
  /** Things picked up, planted or looked at since then, as they stood before. */
  seen: QuestThing[];
  /** What there is to see where a step ended: light that bursts out, or houses that answer. */
  ends: QuestSight[];
  /** What was read at the end of a step, under the name of its quest. */
  read?: { title: string; lines: readonly string[] };
}

/** Somewhere to go, and how near is there. */
export interface QuestTarget {
  x: number;
  z: number;
  reach: number;
  /** The townsperson's id, when it is one. */
  person?: string;
}

export interface QuestLogOptions {
  quests: readonly Quest[];
  puzzles: readonly Puzzle[];
  requests: RequestRules;
  people: readonly Townsperson[];
  hidden?: readonly HiddenPlace[];
  /** The fish in the bag now. */
  carried: () => readonly BagFish[];
  standing: () => {
    level: number;
    visited: readonly string[];
    /** The rods the player owns, by id, once the bag is known. */
    rods?: readonly string[] | undefined;
  };
  /**
   * Which quest is followed, kept in this browser: its id, an empty string for
   * a player who chose to follow none, and null for nothing kept.
   */
  kept: { read: () => string | null; write: (quest: string | null) => void };
  /** Milliseconds since 1970 on this computer. */
  now: () => number;
  /** Seconds since the spirit bell was rung, while it rings, and the rope to ring it by. */
  bell?: { since: () => number | undefined; rope: QuestTarget };
  /** Where the lamplighter's round begins, unless it has. */
  lampAhead?: () => QuestTarget | undefined;
  /** Where a round by boat begins. */
  ringStart?: (course: SailCourse) => { x: number; z: number; reach: number } | undefined;
  /** Where something to do with the grabs and maps of Lashings is done. */
  grab?: (act: ActId) => { x: number; z: number; reach: number } | undefined;
  /** Where the oldest beast of Old Daylight is now. */
  oldest?: () => { x: number; z: number; reach: number } | undefined;
  /** Where something about the storm of the Stormcrown Isles is to be done just now. */
  stormSpot?: (
    what: StormDeed,
    from: { x: number; z: number },
  ) => { x: number; z: number; reach: number } | undefined;
  /** The rains they have let back in at the temple of Swelter. */
  rainsBack?: () => readonly RainId[];
  /** The part of the day and the weather, for what is there only then. */
  sky?: () => { time: TimeOfDay; weather: Weather };
  /** Whether no Listener stands on a plinth now, for a step that reads what is cut there. */
  isBare?: (plinth: string) => boolean;
  /** Seconds the player has kept still, for a step that asks for it. */
  still?: () => { x: number; z: number; seconds: number };
}

type InHand = Pick<UnderWay, 'quest' | 'record' | 'step'>;

const FACTS = { fish: FISH, rarities: RARITIES };
/** How long one of the game's days is, in milliseconds. */
const DAY = WORLD_RULES.dayLengthSeconds * 1000;

/** What there is to see where a step sends a player, if it is of this kind. */
function sightOf(task: QuestTask, kind: QuestSight['kind']): QuestSight | undefined {
  return task.by === 'visit' && task.sight?.kind === kind ? task.sight : undefined;
}

/** The nearest of some places to go. */
function nearest(
  from: { x: number; z: number },
  places: readonly QuestTarget[],
): QuestTarget | undefined {
  const away = ({ x, z }: QuestTarget): number => Math.hypot(x - from.x, z - from.z);
  return [...places].sort((a, b) => away(a) - away(b))[0];
}

/**
 * A player's quests, as the page knows them. The room decides every step and
 * says how things stand; this puts its last word together with the game data,
 * the bag and the player's level, and answers what the rest of the page asks:
 * what is in the quest book, over people's heads, on the goal line and standing
 * in the world. Which quest is followed is the page's own affair, and the only
 * thing settled here.
 *
 * It knows nothing about the scene or the screen, so it can be tested.
 */
export class QuestLog {
  /** Every quest the player has taken, done or not, in the order they were taken. */
  private taken: { quest: Quest; record: QuestRecord }[] = [];
  private requests: readonly RequestView[] = [];
  /** The puzzles as the room last showed them, by id. */
  private readonly views = new Map<string, PuzzleView>();
  /** What to add to this computer's clock to have the room's, in milliseconds. */
  private clockOffset = 0;
  private heard = false;
  /** Hidden places found, by id. */
  private found: readonly string[] = [];
  /** Whom the player has talked to, and on which day by the room's clock. */
  private met = new Map<string, number>();
  private lostFish = 0;
  /** What people have given the player that is given once, by id. */
  private given: readonly string[] = [];
  /** What there is to see and what has been found out in each case under way (`plates.ts`). */
  private cases: readonly CaseView[] = [];
  /** Always a quest with a step in hand, once the room has been heard. */
  private followedId: string | undefined;
  /** A quest not taken yet whose giver the player is on the way to, in place of the followed one. */
  private soughtId: string | undefined;

  constructor(private readonly options: QuestLogOptions) {}

  /** True once the room has sent the quests. Before that nothing is offered: it may be done already. */
  get ready(): boolean {
    return this.heard;
  }

  /**
   * Takes the room's list. A quest that is new since the last list has just
   * been taken, so it is followed. When the followed one is done, the next of
   * those under way is followed in its place, or none if there is no other.
   * Gives what is new, which is nothing on the first list.
   */
  set(message: Extract<QuestMessage, { type: 'quests' }>): QuestNews {
    const { quests, requests, places, now } = message;
    const isFirst = !this.heard;
    const before = new Set(this.taken.map(({ quest }) => quest.id));
    const open = this.openThings();
    const sought = this.inHand();
    // Something the server knows and this page does not has no words or places to show.
    this.taken = quests.flatMap((record) => {
      const quest = this.options.quests.find(({ id }) => id === record.quest);
      return quest ? [{ quest, record }] : [];
    });
    const { people } = this.options.requests;
    this.requests = requests.filter(({ person }) => people.some((one) => one.person === person));
    this.found = places;
    this.clockOffset = now - this.options.now();
    this.heard = true;
    if (message.met) this.met = peopleMet(message.met);
    this.lostFish = message.lost ?? this.lostFish;
    this.given = message.gifts ?? this.given;

    const underWay = this.inHand().map(({ quest }) => quest.id);
    // Everything on the first list is new to this page, but was taken on an earlier visit.
    const newest = isFirst ? undefined : underWay.filter((id) => !before.has(id)).at(-1);
    if (isFirst) this.followedId = this.remembered(underWay);
    else if (newest !== undefined) this.moveOn(newest);
    else if (this.followedId !== undefined && !underWay.includes(this.followedId)) {
      this.moveOn(underWay[0]);
    }
    const left = new Set(this.openThings().map(({ key }) => key));
    /** Whether a step that was in hand is behind the player now. */
    const isOver = ({ quest, record }: InHand): boolean =>
      this.taken.some(
        (one) => one.quest === quest && (one.record.done || one.record.step > record.step),
      );
    const seen = open.filter(({ key, quest }) => !left.has(key) && this.hasTaken(quest));
    const told = seen.find(({ spot }) => spot.tells);
    const read = this.readIn(sought, isOver);
    return {
      taken: isFirst
        ? []
        : this.taken.map(({ quest }) => quest).filter(({ id }) => !before.has(id)),
      // What a quest that was given up had standing about is gone, and nobody picked it up.
      seen,
      ends: sought
        .filter(isOver)
        .flatMap(({ step }) => sightOf(step.task, 'flare') ?? sightOf(step.task, 'answer') ?? []),
      ...(told?.spot.tells && {
        read: { title: this.nameOf(told.quest), lines: told.spot.tells },
      }),
      ...read,
    };
  }

  private nameOf(quest: string): string {
    return this.taken.find((one) => one.quest.id === quest)?.quest.name ?? '';
  }

  /**
   * What the room says of the cases under way. Gives what has been found out since the last
   * word, to be read: nothing on the first, which only says how things stand.
   */
  setCases(cases: readonly CaseView[], isNew: boolean): QuestNews['read'] {
    const before = this.cases;
    this.cases = cases;
    if (!isNew) return undefined;
    for (const { case: id, seen } of cases) {
      const had = before.find((one) => one.case === id)?.seen ?? [];
      const rules = CASES.find((one) => one.id === id);
      for (const { spot, word } of seen) {
        if (had.some((one) => one.spot === spot)) continue;
        const clue = rules?.clues.find((one) => one.spot === spot);
        if (clue) return { title: clue.name, lines: clue.reads[word] ?? [] };
      }
    }
    return undefined;
  }

  /** What a player has found out in a case, a line to each, for the quest book and whoever asks. */
  notes(quest: string): { name: string; words: string }[] {
    const seen = this.cases.find((one) => one.case === quest)?.seen ?? [];
    const clues = CASES.find(({ id }) => id === quest)?.clues ?? [];
    return seen.flatMap(({ spot, word }) => {
      const clue = clues.find((one) => one.spot === spot);
      return clue ? [{ name: clue.name, words: clue.reads[word]?.join(' ') ?? '' }] : [];
    });
  }

  /** What stands at a spot of a case, by who it was. */
  private clueAt(quest: string, spot: string): string | undefined {
    const word = this.cases
      .find((one) => one.case === quest)
      ?.shows.find((one) => one.spot === spot)?.word;
    const clue = CASES.find(({ id }) => id === quest)?.clues.find((one) => one.spot === spot);
    return word === undefined ? undefined : clue?.models?.[word];
  }

  /** What the first of some steps that are over gave to read, or a part of one just ticked off. */
  private readIn(
    before: readonly InHand[],
    isOver: (one: InHand) => boolean,
  ): Pick<QuestNews, 'read'> {
    for (const one of before) {
      const { quest, step, record } = one;
      const now = this.taken.find(({ quest: { id } }) => id === quest.id)?.record;
      const seen = toDo(step, record).find(
        ({ task, part }) =>
          'reads' in task &&
          task.reads !== undefined &&
          (isOver(one) || (part !== undefined && now !== undefined && isTicked(now, part))),
      );
      if (!seen || !('reads' in seen.task) || !seen.task.reads) continue;
      return { read: { title: quest.name, lines: seen.task.reads } };
    }
    return {};
  }

  setPuzzle(view: PuzzleView): void {
    this.views.set(view.puzzle, view);
  }

  // ---------------------------------------------------------------- the quest book

  /** The followed one first, then in the order they were taken. */
  underWay(): UnderWay[] {
    const all = this.inHand().map((one) => ({
      ...one,
      goal: this.goalOf(one),
      followed: one.quest.id === this.followedId,
      parts: this.partsOf(one),
      ...this.noteOn(one),
      mayGiveUp: mayGiveUp(one.quest, one.record),
    }));
    return [...all.filter(({ followed }) => followed), ...all.filter(({ followed }) => !followed)];
  }

  /** Every quest taken, and where it stands. */
  get records(): QuestRecord[] {
    return this.taken.map(({ record }) => record);
  }

  /** The quests finished, in the game data's order. */
  /** The puzzles solved, by id: a step of a quest that is behind the player. */
  solved(): string[] {
    return this.taken.flatMap(({ quest, record }) =>
      quest.steps.flatMap(({ task }, step) =>
        task.by === 'solve' && (record.done || record.step > step) ? [task.puzzle] : [],
      ),
    );
  }

  done(): Quest[] {
    const finished = this.taken.filter(({ record }) => record.done).map(({ quest }) => quest);
    return this.options.quests.filter((quest) => finished.includes(quest));
  }

  /** The hidden places found, by id. */
  get places(): readonly string[] {
    return this.found;
  }

  /** Whether a quest has been taken, finished or not. */
  hasTaken(id: string): boolean {
    return this.records.some(({ quest }) => quest === id);
  }

  isDone(quest: string): boolean {
    return this.taken.some(({ record }) => record.quest === quest && record.done);
  }

  /** Every quest the player may take now, wherever its giver stands. */
  offers(): Quest[] {
    if (!this.heard) return [];
    const standing = this.standing();
    // One that begins by itself is for the player to come upon.
    return this.options.quests.filter((quest) => !quest.starts && mayTake(quest, standing));
  }

  /** The quests of people the player has met that wait for nothing but a level, the next one first. */
  closed(): { quest: Quest; level: number }[] {
    if (!this.heard) return [];
    const standing = this.standing();
    return this.options.quests
      .flatMap((quest) => {
        if (quest.starts || !this.met.has(quest.giver)) return [];
        const level = closedUntil(quest, standing);
        return level === undefined ? [] : [{ quest, level }];
      })
      .sort((a, b) => a.level - b.level);
  }

  /** The quests finished, and how many of the game's days ago each was; and those under way, by id. */
  get days(): { done: Map<string, number>; doing: string[] } {
    const now = this.options.now() + this.clockOffset;
    const done = this.taken.flatMap(({ record: { quest, done, doneAt } }) =>
      done ? [[quest, doneAt === undefined ? 0 : (now - doneAt) / DAY] as const] : [],
    );
    return { done: new Map(done), doing: this.inHand().map(({ quest }) => quest.id) };
  }

  // ---------------------------------------------------------------- the people

  /** How many fish have got away from the player. */
  get lost(): number {
    return this.lostFish;
  }

  /** How many days ago somebody last talked to the player, or nothing if they never have. */
  known(person: string): { days?: number } {
    if (!this.heard) return { days: 0 };
    const day = this.met.get(person);
    if (day === undefined) return {};
    return { days: Math.max(0, dayOf(this.options.now() + this.clockOffset) - day) };
  }

  /** They talk now. The room keeps it, and this page need not wait to hear so. */
  greeted(person: string): void {
    this.met.set(person, dayOf(this.options.now() + this.clockOffset));
  }

  /** Somebody has given the player their one thing: it is on nobody's button from here on. */
  gave(gift: string): void {
    this.given = [...this.given, gift];
  }

  /** What somebody would give the player now, once and never again. */
  giftFrom(person: string): OnceGift | undefined {
    if (!this.heard) return undefined;
    const standing = this.standing();
    return ONCE_GIFTS.find(
      (gift) => gift.person === person && mayHaveGift(gift, standing, this.given),
    );
  }

  /** What there is to say to somebody about quests, the most pressing first. */
  matters(person: string): QuestMatter[] {
    return this.heard ? mattersWith(person, this.options.quests, this.standing()) : [];
  }

  /** What somebody says of the quests they will ask of the player later, but cannot yet. */
  soon(person: string): string[] {
    if (!this.heard) return [];
    const standing = this.standing();
    const theirs = this.options.quests.filter(
      (quest) =>
        quest.giver === person &&
        !this.taken.some((one) => one.quest === quest) &&
        !mayTake(quest, standing),
    );
    const said = theirs.flatMap(({ soon }) => soon ?? []);
    // And the level of the next one, unless they have named that one in their own words.
    const [next] = theirs
      .filter(({ starts }) => !starts)
      .flatMap((quest) => ({ quest, level: closedUntil(quest, standing) ?? 0 }))
      .filter(({ level }) => level > 0)
      .sort((a, b) => a.level - b.level);
    if (!next || said.some((line) => line.split(/\D+/).includes(String(next.level)))) return said;
    return [...said, laterLine(next.quest.id, next.level)];
  }

  /** How things stand with somebody who asks for fish. Undefined for anybody else. */
  request(person: string): RequestView | undefined {
    return this.requests.find((request) => request.person === person);
  }

  /** How many fish each person who asks for some has had. */
  brought(): { person: string; done: number }[] {
    return this.requests.map(({ person, done }) => ({ person, done }));
  }

  /** A fish in the bag for somebody who asked for one: landed since, the lightest of them. */
  toBring(fishId: string): BagFish | undefined {
    return this.toGive(fishId).find(({ fresh }) => fresh);
  }

  /** The fish in the bag that may be handed over to somebody who wants them, the lightest first. */
  toGive(fishId: string): BagFish[] {
    return toHandOver(this.options.carried(), fishId);
  }

  /** The player's own fish that may be shown to somebody, those they mean first, then the dearest. */
  toShow(task: Extract<QuestTask, { by: 'show' }>): BagFish[] {
    const fits = (fish: BagFish): number => Number(isSuchFish(task.wants, fish, FACTS));
    return this.options
      .carried()
      .filter(({ catcher }) => catcher === undefined)
      .sort((a, b) => fits(b) - fits(a) || b.value - a.value);
  }

  /** Whether there is a fish in the bag that somebody would like to be shown. */
  hasToShow(task: Extract<QuestTask, { by: 'show' }>): boolean {
    const [first] = this.toShow(task);
    return first !== undefined && isSuchFish(task.wants, first, FACTS);
  }

  /** The sign over somebody's head: the most pressing thing the player can do beside them. */
  mark(person: string): GiverMark | undefined {
    const matters = this.matters(person);
    // Waiting at a landing to be taken along.
    const waits = ridesNow(QUESTS, this.records).some(
      ({ task, aboard }) => !aboard && task.person === person,
    );
    if (waits) return 'tell';
    if (matters.some((matter) => matter.about === 'tell' && this.canTell(matter))) return 'tell';
    if (matters.some(({ about }) => about === 'offer')) return 'offer';
    const wants = this.request(person)?.wants ?? [];
    return wants.some(({ fish }) => this.toBring(fish)) ? 'wanted' : undefined;
  }

  // ---------------------------------------------------------------- the followed quest

  get followed(): string | undefined {
    return this.followedId;
  }

  /** The player follows a quest that is under way, or none. This browser keeps which for the next visit. */
  follow(quest: string | undefined): void {
    this.soughtId = undefined;
    if (quest === this.followedId) return;
    if (quest !== undefined && !this.inHand().some((one) => one.quest.id === quest)) return;
    this.followedId = quest;
    this.options.kept.write(quest ?? '');
  }

  /**
   * Leads to a quest from wherever it is told of, as in a shop: follows it if it is
   * under way, or else leads to whoever offers it. False if it is neither.
   */
  leadTo(quest: string): boolean {
    this.follow(quest);
    if (this.followedId === quest) return true;
    if (!this.offers().some(({ id }) => id === quest)) return false;
    this.soughtId = quest;
    return true;
  }

  /** The trials somebody holds that the player has passed. */
  passedWith(person: string): { quest: Quest; task: TrialTask }[] {
    return this.options.quests.flatMap((quest) => {
      const at = quest.steps.findIndex(({ task }) => task.by === 'trial');
      const task = quest.steps[at]?.task;
      if (task?.by !== 'trial' || task.person !== person) return [];
      const record = this.records.find((one) => one.quest === quest.id);
      return record && (record.done || record.step > at) ? [{ quest, task }] : [];
    });
  }

  /** Whoever offers the quest the player is on the way to, while it is still theirs to take. */
  private giverSought(): Townsperson | undefined {
    const quest =
      this.soughtId === undefined
        ? undefined
        : this.offers().find(({ id }) => id === this.soughtId);
    return quest && this.options.people.find(({ id }) => id === quest.giver);
  }

  /** The followed quest's goal line with its count, or undefined. */
  goal(): string | undefined {
    const giver = this.giverSought();
    if (giver) return `Talk to ${giver.name}`;
    const lead = this.lead();
    return lead && this.goalOf(lead);
  }

  /**
   * Where the followed quest leads now, from where the player stands. Undefined
   * for a step whose place is theirs to work out, for fish still to be caught,
   * which may be anywhere, and when no quest is followed.
   */
  target(from: { x: number; z: number }): QuestTarget | undefined {
    const giver = this.giverSought();
    if (giver) return { x: giver.x, z: giver.z, reach: giver.reach, person: giver.id };
    const lead = this.lead();
    if (!lead || lead.step.hidden) return undefined;
    return nearest(
      from,
      toDo(lead.step, lead.record).flatMap((one) => this.targetOf(one, from) ?? []),
    );
  }

  /** Where one thing there is to do leads. */
  private targetOf(todo: ToDo, from: { x: number; z: number }): QuestTarget | undefined {
    const { task } = todo;
    // Nothing is there while the bell is silent, so first it must be rung.
    const { bell } = this.options;
    const isStill = task.by === 'find' && task.still === true;
    if (bell && !isStill && !bellHolds(task, bell.since() === undefined ? undefined : Infinity)) {
      return this.canTell(todo) ? bell.rope : undefined;
    }
    switch (task.by) {
      case 'talk':
      case 'show':
      case 'persuade':
      case 'trial':
      case 'bring': {
        if (!this.canTell(todo)) return undefined;
        const person = this.options.people.find(({ id }) => id === task.person);
        return person && { x: person.x, z: person.z, reach: person.reach, person: person.id };
      }
      case 'catch':
      case 'dive':
      case 'wait':
      case 'gather':
        return undefined;
      case 'net':
        // Any lamp will do: they come round to all of them.
        return nearest(
          from,
          MOTHS.lamps.map((lamp) => ({ ...lamp, reach: 2.5 })),
        );
      case 'find': {
        const { found } = todo.record;
        const { reach } = task;
        const open = task.spots.filter(({ id }) => !found.includes(id));
        return nearest(
          from,
          open.map(({ x, z }) => ({ x, z, reach })),
        );
      }
      case 'lamps':
        return this.options.lampAhead ? this.options.lampAhead() : LAMP_ROUND.start;
      case 'lull':
        return nearest(from, SLEEPER.anvils);
      case 'rains': {
        // Any door whose rain is still shut up behind it.
        const back = this.options.rainsBack?.() ?? [];
        const left = SWELTER.temple.doors.filter((_, i) => !back.includes(RAIN_IDS[i] ?? 'dry'));
        return nearest(
          from,
          left.map((door) => ({ ...door, reach: 1.5 })),
        );
      }
      case 'song': {
        const at = INSIDE_ROOMS.find(({ room }) => room.id === task.room)?.sea;
        return at && { x: at.x, z: at.z, reach: at.radius };
      }
      case 'ring': {
        const { x, z, halfX, halfZ } = DAYLIGHT.hollow;
        return { x, z, reach: Math.min(halfX, halfZ) };
      }
      case 'act':
        if (task.act === 'sheet') return sheetSpot(from, this.records);
        if (task.act === 'first-at-sea' || task.act === 'let-by') return LONG_WAY_DOWN.board;
        return (
          this.options.grab?.(task.act) ??
          buildSpot(task.act) ??
          weighSpot(task.act) ??
          bookSpot(task.act) ??
          undertowSpot(task.act, from) ??
          actSpot(task.act, from)
        );
      case 'walk':
        return this.options.oldest?.();
      case 'snatch':
        return NINEPENNY_LINE.board;
      case 'cloud':
        return DANGLES.loose;
      case 'storm':
        return this.options.stormSpot?.(task.what, from);
      case 'pour': {
        const highest = POUR.jugs.filter(({ shelf }) => shelf === 0);
        return nearest(
          from,
          highest.map(({ x, z }) => ({ x, z, reach: POUR.reach })),
        );
      }
      case 'ride': {
        const { from, to, person } = task;
        if (todo.record.found.includes(ABOARD)) return to;
        return { x: from.x, z: from.z, reach: RIDE_REACH, person };
      }
      case 'lead': {
        const { from, to } = task;
        if (todo.record.found.includes(ABOARD)) return to;
        return { x: from.x, z: from.z, reach: LEAD_REACH };
      }
      case 'shelter':
        // Whoever comes next may come from anywhere.
        return undefined;
      case 'visit':
      case 'emote':
      case 'still':
      case 'post':
        return { x: task.x, z: task.z, reach: task.reach };
      case 'sail': {
        if (task.course) return this.options.ringStart?.(task.course);
        // To the mouth of the course, on the side it is entered from.
        const [first] = ARCHES.course;
        const arch = first && ARCHES.arches[first.arch];
        return arch && { x: (arch.left + arch.right) / 2, z: arch.z - first.way * 6, reach: 14 };
      }
      case 'solve': {
        // Where nothing shows which are right, only those nobody has turned yet are sure to be wrong.
        const left = this.pieces().filter(
          ({ puzzle, spot, facing, lit }) =>
            puzzle.id === task.puzzle && !lit && (!puzzle.together || facing === (spot.turn ?? 0)),
        );
        return nearest(
          from,
          left.map(({ puzzle: { reach }, spot: { x, z } }) => ({ x, z, reach })),
        );
      }
    }
  }

  // ---------------------------------------------------------------- the world

  /**
   * Whether a step in hand has something to find that is not there yet, since the
   * bell has not rung for long enough. Once this changes, `things` does too.
   */
  waitsForBell(): boolean {
    const since = this.options.bell?.since();
    return this.taken.some(({ quest, record }) => {
      const task = record.done ? undefined : quest.steps[record.step]?.task;
      return task?.by === 'find' && !bellHolds(task, since);
    });
  }

  /**
   * What quests put in the world for this player. For a step of things to find:
   * its model at the spots still open, and at those seen to whatever it leaves
   * there, which stays for good once the step or the quest is done.
   */
  things(): QuestThing[] {
    const things: QuestThing[] = [];
    for (const { quest, record } of this.taken) {
      quest.steps.forEach(({ task }, at) => {
        const isPast = record.done || at < record.step;
        // Nothing gives away a step the player has not come to.
        if (task.by !== 'find' || (!isPast && at > record.step)) return;
        if (!isPast && !bellHolds(task, this.options.bell?.since())) return;
        const sky = this.options.sky?.();
        if (!isPast && sky && !holdsNow(task, sky)) return;
        for (const spot of task.spots) {
          const open = !isPast && !record.found.includes(spot.id);
          if (open && task.bare && !this.options.isBare?.(spot.id)) continue;
          // What there is to see of a case lies there until it is closed.
          const clue = record.done ? undefined : this.clueAt(quest.id, spot.id);
          const leaves = clue ?? spot.leaves ?? task.leaves;
          if (!open && leaves === undefined) continue;
          things.push({
            key: `${quest.id}/${spot.id}`,
            quest: quest.id,
            spot,
            reach: task.reach,
            label: task.label,
            model: open ? (clue ?? spot.stands ?? task.model) : leaves,
            open,
          });
        }
      });
      if (!record.done) continue;
      for (const { model, variant, ...spot } of quest.leaves ?? []) {
        things.push({
          key: `${quest.id}/${spot.id}`,
          quest: quest.id,
          spot,
          reach: 0,
          label: '',
          model,
          ...(variant !== undefined && { variant }),
          open: false,
        });
      }
    }
    // The rods that wait for their deed stand beside whoever sells them, until the player has their own.
    const owned = this.options.standing().rods;
    for (const { id, opens, stands } of owned ? this.options.quests : []) {
      if (opens === undefined || !stands || owned?.includes(opens)) continue;
      const { lean = 0, ...spot } = stands;
      const leans = lean !== 0 && !this.isDone(id);
      things.push({
        // Another thing once it stands straight, so that it is set up anew.
        key: `rod/${opens}${leans ? '/leaning' : ''}`,
        quest: '',
        spot: { id: opens, ...spot },
        ...(leans && { lean }),
        reach: 0,
        label: '',
        model: opens,
        open: false,
        onShow: true,
      });
    }
    for (const { id, leaves } of this.options.hidden ?? []) {
      if (!leaves || !this.found.includes(id)) continue;
      const { model, variant, scale, ...spot } = leaves;
      things.push({
        key: `place/${id}`,
        quest: '',
        spot: { id, ...spot },
        reach: 0,
        label: '',
        model,
        ...(variant !== undefined && { variant }),
        ...(scale !== undefined && { scale }),
        open: false,
      });
    }
    return things;
  }

  /** The quests that this player may begin now by using what is there (`starts.use`). */
  toBegin(now: { time: TimeOfDay; weather: Weather }) {
    if (!this.heard) return [];
    const standing = this.standing();
    return this.options.quests.flatMap(({ id, starts, ...quest }) =>
      starts?.use && holdsNow(starts, now) && mayTake({ id, starts, ...quest }, standing)
        ? [{ quest: id, label: starts.use, x: starts.x, z: starts.z, reach: starts.reach }]
        : [],
    );
  }

  /**
   * Where small lights go round for this player at this hour. A quest has them
   * from the step that leads there until it is done, so whoever goes to tell of
   * them can look again on the way.
   */
  lights(now: { time: TimeOfDay; weather: Weather }): QuestSight[] {
    const waiting = this.heard
      ? this.options.quests.flatMap((quest) =>
          // A bottle lies where it lies: the page has it there itself.
          quest.starts?.sight.kind === 'lights' &&
          holdsNow(quest.starts, now) &&
          mayTake(quest, this.standing())
            ? quest.starts.sight
            : [],
        )
      : [];
    const underWay = this.inHand().flatMap(({ quest, record }) =>
      quest.steps
        .slice(0, record.step + 1)
        .flatMap(({ task }) =>
          task.by === 'visit' && holdsNow(task, now) ? (sightOf(task, 'lights') ?? []) : [],
        ),
    );
    return [...waiting, ...underWay];
  }

  private openThings(): QuestThing[] {
    return this.things().filter(({ open }) => open);
  }

  /** Every piece of every puzzle. They stand there for all to see, asked about or not. */
  pieces(): QuestPiece[] {
    const asked = this.inHand().flatMap(({ step: { task } }) =>
      task.by === 'solve' ? task.puzzle : [],
    );
    return this.options.puzzles.flatMap((puzzle) => {
      const view = this.views.get(puzzle.id);
      // Until the room has shown it, as nobody has touched it.
      const state = view?.state ?? freshPuzzle(puzzle);
      return puzzle.pieces.map((spot, index) => ({
        puzzle,
        index,
        spot,
        facing: puzzle.kind === 'turn' ? (state[index] ?? 0) : 0,
        lit: view?.lit.includes(index) ?? false,
        open: asked.includes(puzzle.id),
      }));
    });
  }

  // ---------------------------------------------------------------- the steps in hand

  /** The quests under way with the step in hand, in the order they were taken. */
  private inHand(): InHand[] {
    return this.taken.flatMap(({ quest, record }) => {
      const step = stepOf(quest, record);
      return step ? [{ quest, record, step }] : [];
    });
  }

  /**
   * The quest to follow on a new visit. This browser may never have been told
   * of one, on a second device, or may have kept one that is over by now or is
   * another player's: then it is the first of those under way.
   */
  private remembered(underWay: readonly string[]): string | undefined {
    const kept = this.options.kept.read();
    if (kept === '') return undefined;
    return kept !== null && underWay.includes(kept) ? kept : underWay[0];
  }

  /** Follows another quest, or none if there is no other, which is not the same as choosing none. */
  private moveOn(quest: string | undefined): void {
    this.soughtId = undefined;
    this.followedId = quest;
    this.options.kept.write(quest ?? null);
  }

  /** The followed quest, with its step in hand. */
  private lead(): InHand | undefined {
    return this.inHand().find(({ quest }) => quest.id === this.followedId);
  }

  private standing(): QuestStanding {
    const { rods = [], ...standing } = this.options.standing();
    return { ...standing, rods, records: this.taken.map(({ record }) => record) };
  }

  /** How many fish a step asks for are there to hand over. A favourite or a special one is not. */
  private held(task: QuestTask): number {
    return task.by === 'bring' ? this.toGive(task.fish).length : 0;
  }

  private goalOf({ step, record }: InHand): string {
    const { task } = step;
    if (task.by === 'still') {
      const at = this.options.still?.();
      const isThere = at && Math.hypot(at.x - task.x, at.z - task.z) <= task.reach;
      const seconds = isThere ? Math.min(task.seconds, Math.floor(at.seconds)) : 0;
      return seconds > 0 ? `${step.goal} ${seconds}/${task.seconds}` : step.goal;
    }
    return questGoal(step, record, this.held(task));
  }

  /** Whether any quest under way is at a step of this kind. */
  isAt(by: QuestTask['by']): boolean {
    return this.taken.some(
      ({ quest, record }) => !record.done && quest.steps[record.step]?.task.by === by,
    );
  }

  /** Whether the followed quest counts the seconds the player keeps still. */
  get countsStill(): boolean {
    return this.lead()?.step.task.by === 'still';
  }

  /** The parts of a step that come in any order, with a count where one has it. */
  private partsOf({ step, record }: InHand): UnderWay['parts'] {
    if (step.task.by !== 'gather') return [];
    const open = toDo(step, record);
    return step.task.parts.map((part) => {
      const left = open.find((one) => one.part === part);
      const count = left && stepCount(left.task, left.record, this.held(left.task));
      return {
        goal: count && count.need > 1 ? `${part.goal} ${count.have}/${count.need}` : part.goal,
        ticked: !left,
      };
    });
  }

  /** How long there is still to wait, in words. */
  private noteOn({ step: { task }, record }: InHand): Pick<UnderWay, 'note'> {
    if (task.by !== 'wait') return {};
    const left = waitLeft(task, record, { now: this.options.now() + this.clockOffset, day: DAY });
    const minutes = Math.max(1, Math.ceil(left / 60_000));
    const hours = Math.round(minutes / 60);
    const [count, unit] = minutes < 90 ? [minutes, 'minute'] : [hours, 'hour'];
    return { note: `About ${count} ${unit}${count === 1 ? '' : 's'} more, here or away` };
  }

  /** Whether the person a step ends with can be told now. One who wants fish waits for all of them. */
  private canTell({ task, record }: Pick<ToDo, 'task' | 'record'>): boolean {
    if (task.by === 'show') return this.hasToShow(task);
    if (task.by !== 'bring') return true;
    const { have, need } = stepCount(task, record, this.held(task));
    return have >= need;
  }
}
