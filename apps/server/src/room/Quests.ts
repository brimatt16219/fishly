import type {
  FishSpecies,
  HiddenPlace,
  OnceGift,
  Puzzle,
  Quest,
  QuestTask,
  Requester,
  TimeOfDay,
  TrialTask,
  Weather,
} from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  averageGrams,
  canHook,
  catchXp,
  dayOf,
  drawnOrder,
  FACES,
  freshPuzzle,
  GIVEN_RECORD,
  isFresh,
  isWithPerson,
  LONG_KNOWN,
  litPieces,
  mayGiveUp,
  mayHaveGift,
  mayTake,
  newQuest,
  newRequest,
  PEOPLE_RECORD,
  PLACES_RECORD,
  type PuzzleState,
  type PuzzleView,
  peopleMet,
  type QuestEvent,
  type QuestMessage,
  type QuestRecord,
  type QuestStanding,
  questAfter,
  type RequestRecord,
  requestGift,
  requestRarities,
  rightPieces,
  saleValue,
  solvedPuzzle,
  startsHere,
  stepOf,
  stream,
  toDo,
  touchPuzzle,
  type WithPerson,
} from '@fishly/shared';
import type { Pay } from '../db/PlayerStore.ts';

/** A quest that something moved on. */
export interface Moved {
  quest: Quest;
  record: QuestRecord;
  /** A step was finished, and perhaps the quest with it. */
  stepped: boolean;
  /** The part of a step that was ticked off, when no more than that. */
  part?: string;
}

/** A piece of a puzzle touched. */
export interface Turned extends PuzzleView {
  wrong?: true;
  solved?: true;
}

/** The ways a puzzle can stand, as numbers in words: a record keeps words. */
const NUMBER = /^\d{1,3}$/;

/** Asked-for fish are at most this share of the heaviest a player's rods can hold. */
const EASY_SHARE = 0.5;

/** One player's quests, the puzzles as they have them, and what people have asked them for. */
export class Quests {
  private readonly content: Content;
  private readonly seed: () => number;
  private readonly records = new Map<string, QuestRecord>();
  private readonly requests = new Map<string, RequestRecord>();
  /** Hidden places found, by id. */
  private readonly found: string[] = [];
  /** Whom the player has talked to, and on which day; and how many fish have got away. */
  private readonly met = new Map<string, number>();
  private lost = 0;
  /** What people have given them that is given once, by id. */
  private readonly gifts: string[] = [];
  /** The fish each person had last, by person. Kept only while the player is here. */
  private readonly brought = new Map<string, string>();
  /** Puzzles as they stand, once touched on this visit. A solved one is a step done. */
  private readonly states = new Map<string, PuzzleState>();

  constructor(
    content: Content,
    seed: () => number,
    saved?: { quests: readonly QuestRecord[]; requests: readonly RequestRecord[] },
  ) {
    this.content = content;
    this.seed = seed;
    for (const record of saved?.quests ?? []) {
      if (record.quest === PLACES_RECORD) this.found.push(...record.found);
      if (record.quest === GIVEN_RECORD) this.gifts.push(...record.found);
      if (record.quest === PEOPLE_RECORD) {
        for (const [person, day] of peopleMet(record.found)) this.met.set(person, day);
        this.lost = record.count;
      }
      const quest = this.questOf(record.quest);
      // A quest taken out of the game, or made shorter, since it was saved.
      if (!quest) continue;
      const step = Math.min(record.step, record.done ? record.step : quest.steps.length - 1);
      this.records.set(record.quest, { ...record, step });
    }
    for (const request of saved?.requests ?? []) this.requests.set(request.person, { ...request });
    // Whoever gave them a quest or had a fish of them is no stranger, though nobody wrote it down.
    const known = [
      ...[...this.records.keys()].map((id) => this.questOf(id)?.giver),
      ...this.requests.keys(),
    ];
    for (const person of known) {
      if (person && !this.met.has(person)) this.met.set(person, LONG_KNOWN);
    }
  }

  /** The quests finished, by id. */
  get done(): string[] {
    return [...this.records.values()].filter(({ done }) => done).map(({ quest }) => quest);
  }

  /** Every quest taken, and where it stands. */
  get taken(): Iterable<QuestRecord> {
    return this.records.values();
  }

  /** Whether something a player is about to do would move a quest of theirs on. */
  expects(event: QuestEvent): boolean {
    return this.content.quests.some((quest) => {
      const record = this.records.get(quest.id);
      return record !== undefined && questAfter(quest, record, event, this.content) !== undefined;
    });
  }

  /** The puzzles solved, by id. */
  get solved(): string[] {
    return this.content.puzzles.filter((puzzle) => this.isSolved(puzzle)).map(({ id }) => id);
  }

  /** Everything, as the page is told it. */
  view(now: number): QuestMessage {
    return {
      type: 'quests',
      quests: [...this.records.values()],
      requests: this.content.requests.people.map(({ person }) => {
        const { wants, done } = this.requests.get(person) ?? newRequest(person);
        return { person, done, wants: wants.map((fish) => ({ fish, ...this.payFor(fish) })) };
      }),
      places: [...this.found],
      now,
      met: this.metInWords(),
      lost: this.lost,
      gifts: [...this.gifts],
    };
  }

  // ------------------------------------------------------- what people notice

  private metInWords(): string[] {
    return [...this.met].map(([person, day]) => `${person}:${day}`);
  }

  private get peopleRecord(): QuestRecord {
    return { ...newQuest(PEOPLE_RECORD), count: this.lost, found: this.metInWords() };
  }

  /** The player talks to somebody. Gives the record to save, on the first word of a day only. */
  greet(person: string, now: number): QuestRecord | undefined {
    const today = dayOf(now);
    if (this.met.get(person) === today) return undefined;
    this.met.set(person, today);
    return this.peopleRecord;
  }

  /**
   * Somebody gives the player a thing that is given once. Gives the gift and the record
   * to save, or nothing if it is not for them or they have had it. The record counts the
   * gifts, so that the store refuses to pay for the same one twice.
   */
  give(
    giftId: string,
    standing: Omit<QuestStanding, 'records'>,
  ): { gift: OnceGift; record: QuestRecord } | undefined {
    const gift = this.content.onceGifts.find(({ id }) => id === giftId);
    const records = [...this.records.values()];
    if (!gift || !mayHaveGift(gift, { ...standing, records }, this.gifts)) return undefined;
    this.gifts.push(gift.id);
    const found = [...this.gifts];
    return { gift, record: { ...newQuest(GIVEN_RECORD), count: found.length, found } };
  }

  /** How many fish got away from them so far. */
  get gotAwayCount(): number {
    return this.lost;
  }

  /** For the development tools: so many got away before. */
  putLost(count: number): void {
    this.lost = count;
  }

  /** A fish got away. Gives the record to save. */
  gotAway(): QuestRecord {
    this.lost += 1;
    return this.peopleRecord;
  }

  // --------------------------------------------------------- hidden places

  /** The hidden places found, by id. */
  get people(): ReadonlySet<string> {
    return new Set(this.met.keys());
  }

  get places(): readonly string[] {
    return this.found;
  }

  /**
   * The hidden places a player stands in, by what they do there: with a button, or simply by
   * being there. `on` is what carries them, whose deck the spot is on.
   */
  placeAt(spot: { x: number; z: number }, id?: string, on?: string): HiddenPlace | undefined {
    return this.content.hidden.find(
      (place) =>
        place.on === on &&
        (id === undefined ? place.label === undefined : place.id === id) &&
        Math.hypot(place.x - spot.x, place.z - spot.z) <= place.reach,
    );
  }

  /** A hidden place is found. Gives the record to save, or nothing if it was found before. */
  find(place: HiddenPlace): QuestRecord | undefined {
    if (this.found.includes(place.id)) return undefined;
    this.found.push(place.id);
    return { ...newQuest(PLACES_RECORD), found: [...this.found] };
  }

  /** Takes a quest, if the player may. Gives nothing if not. */
  take(questId: string, standing: Omit<QuestStanding, 'records'>) {
    const quest = this.questOf(questId);
    const records = [...this.records.values()];
    if (!quest || !mayTake(quest, { ...standing, records })) return undefined;
    const record = newQuest(quest.id);
    this.records.set(quest.id, record);
    return record;
  }

  /**
   * Gives up a quest under way: the player has it no more, and may take it again
   * from its beginning. False if it cannot be given up now.
   */
  giveUp(questId: string): boolean {
    const quest = this.questOf(questId);
    const record = this.records.get(questId);
    if (!quest || !record || !mayGiveUp(quest, record)) return false;
    this.records.delete(questId);
    // The things in the world that it had them turn or strike are as nobody has touched them.
    for (const { task } of quest.steps) if (task.by === 'solve') this.states.delete(task.puzzle);
    return true;
  }

  /** A job of one of the crews of Lashings is taken in hand. The crews say whether it may be (`Crews.ts`). */
  startJob(quest: Quest): QuestRecord {
    const record = newQuest(quest.id);
    this.records.set(quest.id, record);
    return record;
  }

  hasJob(id: string): boolean {
    return this.records.has(id) && this.questOf(id)?.kind === 'job';
  }

  /** The jobs in hand, by id. */
  get jobs(): string[] {
    return [...this.records.keys()].filter((id) => this.hasJob(id));
  }

  /** A job is done or laid down. It may be taken again another time, from its beginning. */
  dropJob(id: string): void {
    this.records.delete(id);
  }

  /** A quest that begins by itself where the player stands now, taken for them. */
  begin(
    at: { x: number; z: number; time: TimeOfDay; weather: Weather },
    standing: { level: number; visited: readonly string[] },
  ): QuestRecord | undefined {
    const quest = this.content.quests.find((one) => startsHere(one, at));
    return quest && this.take(quest.id, standing);
  }

  /** A quest that begins once its player uses what is there (`starts.use`), taken for them if they stand by it now. */
  beginBy(
    questId: string,
    at: { x: number; z: number; time: TimeOfDay; weather: Weather },
    standing: { level: number; visited: readonly string[] },
  ): QuestRecord | undefined {
    const quest = this.questOf(questId);
    return quest && startsHere(quest, at, true) ? this.take(quest.id, standing) : undefined;
  }

  /** The step a player is on in a quest. */
  stepOf(questId: string) {
    const quest = this.questOf(questId);
    const record = this.records.get(questId);
    const step = quest && record && stepOf(quest, record);
    return step && { quest, record, step };
  }

  /** What is between the player and somebody in the step in hand: the step itself, or a part of it. */
  between(questId: string, partId?: string): WithPerson | undefined {
    const at = this.stepOf(questId);
    const open = at ? toDo(at.step, at.record) : [];
    const task = open.find(({ part }) => part?.id === partId)?.task;
    return task && isWithPerson(task) ? task : undefined;
  }

  /**
   * The trial of a quest that a player may try now: the one in hand, for which something
   * `hangs` on it, or one they have passed before, for nothing.
   */
  trialOf(questId: string): { task: TrialTask; hangs: boolean } | undefined {
    const quest = this.questOf(questId);
    const record = this.records.get(questId);
    if (!quest || !record) return undefined;
    const at = quest.steps.findIndex(({ task }) => task.by === 'trial');
    const task = quest.steps[at]?.task;
    if (task?.by !== 'trial' || (!record.done && record.step < at)) return undefined;
    return { task, hangs: !record.done && record.step === at };
  }

  /** What a player has said so far to somebody who has to be talked round. Gives the record to save if it changed. */
  keepSaid(questId: string, said: readonly string[]): QuestRecord | undefined {
    const record = this.records.get(questId);
    if (!record || record.found.join() === said.join()) return undefined;
    const kept = { ...record, found: [...said] };
    this.records.set(questId, kept);
    return kept;
  }

  /** Whether any quest under way waits for time to go by. */
  get isWaiting(): boolean {
    return this.isAt('wait');
  }

  /** Whether any quest under way is at a step of this kind. */
  isAt(by: QuestTask['by']): boolean {
    return [...this.records.values()].some(
      ({ quest, done }) => !done && this.stepOf(quest)?.step.task.by === by,
    );
  }

  /** Something the player did: moves on every quest it counts for, and gives those. */
  happened(event: QuestEvent, only?: string): Moved[] {
    const moved: Moved[] = [];
    for (const before of [...this.records.values()]) {
      if (before.done || (only !== undefined && before.quest !== only)) continue;
      const quest = this.questOf(before.quest);
      const record = quest && questAfter(quest, before, event, this.content);
      if (!record) continue;
      const kept = record.done ? { ...record, doneAt: Date.now() } : record;
      this.records.set(quest.id, kept);
      const stepped = kept.step !== before.step;
      const task = quest.steps[before.step]?.task;
      const part =
        !stepped && task?.by === 'gather'
          ? task.parts.find(({ id }) => kept.found.includes(id) && !before.found.includes(id))
          : undefined;
      moved.push({ quest, record: kept, stepped, ...(part && { part: part.id }) });
    }
    return moved;
  }

  /** Development: puts a player at a step of a quest, or at its end. */
  putAt(questId: string, step: number | undefined): void {
    const quest = this.questOf(questId);
    if (!quest) return;
    const done = step === undefined || step >= quest.steps.length;
    this.records.set(questId, {
      ...newQuest(questId),
      step: done ? quest.steps.length : Math.max(0, Math.floor(step)),
      done,
      ...(done && { doneAt: Date.now() }),
    });
  }

  // -------------------------------------------------------------- puzzles

  puzzleOf(id: string): Puzzle | undefined {
    return this.content.puzzles.find((puzzle) => puzzle.id === id);
  }

  /** Every puzzle as the player has it. */
  puzzles(): PuzzleView[] {
    return this.content.puzzles.map((puzzle) => this.puzzleView(puzzle));
  }

  /** Whether the player has been asked to solve a puzzle and has not yet. */
  isAsked(puzzleId: string): boolean {
    return this.askedFor(puzzleId) !== undefined;
  }

  /**
   * Turns or strikes a piece. How the puzzle stands is kept with its quest
   * each time a piece comes right or goes wrong, so that a break does not
   * undo it: `kept` is the record to save then.
   */
  touch(puzzle: Puzzle, piece: number): { turned: Turned; kept?: QuestRecord } {
    const answer = this.answerOf(puzzle);
    const before = rightPieces(puzzle, answer, this.stateOf(puzzle));
    const { state, solved, wrong } = touchPuzzle(puzzle, answer, this.stateOf(puzzle), piece);
    this.states.set(puzzle.id, state);
    const lit = litPieces(puzzle, answer, state);
    const turned = {
      puzzle: puzzle.id,
      state,
      lit,
      ...(wrong && { wrong }),
      ...(solved && { solved }),
    };
    const record = this.askedFor(puzzle.id);
    // Solved, the step is done, and the record says so without this.
    if (!record || solved || rightPieces(puzzle, answer, state).join() === before.join())
      return { turned };
    const kept = { ...record, found: state.map(String) };
    this.records.set(kept.quest, kept);
    return { turned, kept };
  }

  /** The record of the quest that now asks for a puzzle to be solved. */
  private askedFor(puzzleId: string): QuestRecord | undefined {
    return [...this.records.values()].find(({ quest }) => {
      const task = this.stepOf(quest)?.step.task;
      return task?.by === 'solve' && task.puzzle === puzzleId;
    });
  }

  private puzzleView(puzzle: Puzzle): PuzzleView {
    const state = this.stateOf(puzzle);
    return { puzzle: puzzle.id, state, lit: litPieces(puzzle, this.answerOf(puzzle), state) };
  }

  private stateOf(puzzle: Puzzle): PuzzleState {
    if (this.isSolved(puzzle)) return solvedPuzzle(puzzle, this.answerOf(puzzle));
    return this.states.get(puzzle.id) ?? this.leftAs(puzzle) ?? freshPuzzle(puzzle);
  }

  /** How a player left a puzzle on an earlier visit, if it still has as many pieces. */
  private leftAs(puzzle: Puzzle): PuzzleState | undefined {
    const kept = this.askedFor(puzzle.id)?.found ?? [];
    if (!kept.every((word) => NUMBER.test(word))) return undefined;
    const state = kept.map(Number);
    const { kind, pieces } = puzzle;
    if (kind === 'turn') {
      return state.length === pieces.length && state.every((face) => face < FACES)
        ? state
        : undefined;
    }
    return state.every((piece) => piece < pieces.length) ? state : undefined;
  }

  private isSolved(puzzle: Puzzle): boolean {
    return this.content.quests.some(({ id, steps }) => {
      const record = this.records.get(id);
      const at = steps.findIndex(({ task }) => task.by === 'solve' && task.puzzle === puzzle.id);
      return record !== undefined && at >= 0 && (record.done || record.step > at);
    });
  }

  /** Whose they are, for puzzles that have another answer for each player. */
  owner = '';

  /** The tune of a puzzle that is played where one asks for it. */
  tuneOf(puzzle: Puzzle): number[] {
    return [...this.answerOf(puzzle).pieces];
  }

  private answerOf(puzzle: Puzzle) {
    const answer = this.content.answers[puzzle.id];
    if (!answer) throw new Error(`The game data has no answer to ${puzzle.id}`);
    if (answer.drawn) {
      return { ...answer, pieces: drawnOrder(this.owner, puzzle.id, puzzle.pieces.length) };
    }
    return answer;
  }

  // ------------------------------------------------------------- requests

  requesterOf(person: string): Requester | undefined {
    return this.content.requests.people.find((one) => one.person === person);
  }

  /** What somebody would like, chosen now if they have not said yet, or have had one of it. */
  ask(
    requester: Requester,
    { now, strongest, heatproof }: { now: number; strongest: number; heatproof: boolean },
  ): { request: RequestRecord; isNew: boolean } | undefined {
    const before = this.requests.get(requester.person) ?? newRequest(requester.person);
    const { shows } = this.content.requests;
    const kept = before.wants.filter((fish) => this.speciesOf(fish));
    if (kept.length >= shows) return { request: before, isNew: false };
    const rarities = requestRarities(this.content.requests, before.done);
    const fits = this.content.fish.filter(
      (fish) =>
        fish.area === requester.area &&
        rarities.includes(fish.rarity) &&
        !kept.includes(fish.id) &&
        canHook(fish, strongest * EASY_SHARE) &&
        // Nobody asks for what bites only while the bell rings.
        !this.content.secrets[fish.id]?.only &&
        // Nor for what lives in lava alone, of somebody with no rod for it.
        (heatproof || this.isInWater(fish)) &&
        // Nor for what keeps to one season: what they would like has no end, and a season has.
        !this.content.secrets[fish.id]?.prefers.season,
    );
    if (fits.length === 0) {
      return kept.length > 0 ? { request: before, isNew: false } : undefined;
    }
    // Not what they have just had, unless there are too few others.
    const last = this.brought.get(requester.person);
    const others = fits.filter(({ id }) => id !== last);
    const from = others.length >= shows - kept.length ? others : fits;
    const random = stream(this.seed(), 'request');
    const wants = [...kept];
    while (wants.length < shows && from.length > 0) {
      const [one] = from.splice(Math.floor(random() * from.length), 1);
      if (one) wants.push(one.id);
    }
    // What was asked for before there were three to choose from keeps its day.
    const request = { ...before, wants, since: kept.length > 0 ? before.since : now };
    this.requests.set(requester.person, request);
    return { request, isNew: true };
  }

  /** Whether a fish can be caught with a rod that lava burns. */
  private isInWater({ id, area }: FishSpecies): boolean {
    const waters = this.content.areas.find((one) => one.id === area)?.habitats ?? [];
    const own = this.content.secrets[id]?.habitats ?? [];
    return waters.some((water) => !water.liquid && own.includes(water.id));
  }

  /** The fish of a bag that somebody may have for one they would like: landed since they said so. */
  freshFor<F extends { landedAt?: number }>(
    person: string,
    fish: string,
    toGive: (fishId: string) => readonly F[],
  ): F | undefined {
    const request = this.requests.get(person);
    if (!request?.wants.includes(fish)) return undefined;
    return toGive(fish).find((one) => isFresh(one, request));
  }

  /** The items of a bag that somebody would have now, for the page to show. */
  freshIn<F extends { id: string; landedAt?: number }>(
    toGive: (fishId: string) => readonly F[],
  ): Set<string> {
    const fresh = [...this.requests.values()].flatMap((request) =>
      request.wants.flatMap((fish) => toGive(fish).filter((one) => isFresh(one, request))),
    );
    return new Set(fresh.map(({ id }) => id));
  }

  /** They have a fish they wanted: what it pays, and how things stand after. */
  deliver(person: string, fish: string): { request: RequestRecord; pay: Pay } | undefined {
    const before = this.requests.get(person);
    if (!before?.wants.includes(fish)) return undefined;
    const done = before.done + 1;
    const pay = { ...this.payFor(fish), bait: requestGift(this.content.requests, done) };
    // The others go with it: next time they think of something else.
    const request = { ...before, done, wants: [] };
    this.brought.set(person, fish);
    this.requests.set(person, request);
    return { request, pay };
  }

  /** How many fish each person has had, for what comes after so many. */
  /** Every fish that somebody would like of them, by id. */
  get wanted(): string[] {
    return [...this.requests.values()].flatMap(({ wants }) => wants);
  }

  get broughtTo(): { person: string; done: number }[] {
    return [...this.requests.values()].map(({ person, done }) => ({ person, done }));
  }

  /**
   * What a fish is worth to whoever asked: some times its usual price, or the
   * least paid for one so rare if that is more, and as many times a catch's XP.
   */
  private payFor(fishId: string): { coins: number; xp: number } {
    const fish = this.speciesOf(fishId);
    if (!fish) return { coins: 0, xp: 0 };
    const { areas, rarities, rules, requests } = this.content;
    const area = areas.find(({ id }) => id === fish.area);
    const rarity = rarities.find(({ id }) => id === fish.rarity);
    const atStall = saleValue(fish.pricePerKg, averageGrams(fish, rules), rules);
    return {
      coins: Math.max(requests.least[fish.rarity] ?? 0, Math.round(atStall * requests.pays)),
      xp: catchXp(area?.baseXp ?? 0, rarity?.xp ?? 0, false, rules) * requests.pays,
    };
  }

  private speciesOf(id: string): FishSpecies | undefined {
    return this.content.fish.find((fish) => fish.id === id);
  }

  private questOf(id: string): Quest | undefined {
    return (
      this.content.quests.find((quest) => quest.id === id) ??
      this.content.crews.jobs.find(({ quest }) => quest.id === id)?.quest
    );
  }
}
