import type { AreaId, DreamRules } from '@fishly/content';
import {
  DREAMS_RECORD,
  type DreamMessage,
  type DreamProblem,
  dreamLeft,
  dreamWater,
  newQuest,
  type QuestRecord,
  ROOM,
  readDreamRequest,
  wordOf,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from the horn, in metres. */
const REACH_SLACK = 0.6;

/**
 * What the giant of Emberjaw dreams, for each player their own: the word that
 * was whispered last, how long it holds, and the water behind his eyelid.
 */
export class Dreams {
  private readonly room: Around;
  private readonly now: () => number;
  private readonly dreams = new Map<string, { word: string; at: number }>();
  private readonly dreamt = new Map<string, string[]>();
  /** Puts somebody out of the dream, onto his cheek. */
  private readonly wake: (seat: Seat) => void;
  private readonly changed: (seat: Seat) => void;

  constructor(
    room: Around,
    now: () => number,
    wake: (seat: Seat) => void,
    changed: (seat: Seat) => void,
  ) {
    this.room = room;
    this.now = now;
    this.wake = wake;
    this.changed = changed;
  }

  private get rules(): DreamRules {
    return this.room.content.dreams;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const kept = quests.find(({ quest }) => quest === DREAMS_RECORD)?.found ?? [];
    this.dreamt.set(
      seat.id,
      kept.filter((id) => wordOf(this.rules, id)),
    );
    this.greet(seat);
  }

  /** Tells a page how things stand, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    this.tell(seat, { type: 'dreamt', words: [...this.words(seat)] });
    const dream = this.dreams.get(seat.id);
    if (dream) this.tell(seat, { type: 'dream', word: dream.word, ago: this.now() - dream.at });
  }

  gone(seat: Seat): void {
    this.dreams.delete(seat.id);
    this.dreamt.delete(seat.id);
  }

  private words(seat: Seat): readonly string[] {
    return this.dreamt.get(seat.id) ?? [];
  }

  /** In how many dreams a player has landed a fish. */
  count(seat: Seat): number {
    return this.words(seat).length;
  }

  /** What he dreams of for a player now, by its word. */
  of(seat: Seat): string | undefined {
    const dream = this.dreams.get(seat.id);
    if (!dream) return undefined;
    return dreamLeft(this.rules, this.now() - dream.at) === undefined ? undefined : dream.word;
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readDreamRequest(raw);
    if (!request) return;
    const problem = this.whyNot(seat, request.word);
    if (problem) {
      this.tell(seat, { type: 'unheard', problem });
      return;
    }
    this.dreams.set(seat.id, { word: request.word, at: this.now() });
    this.tell(seat, { type: 'dream', word: request.word, ago: 0 });
  }

  private whyNot(seat: Seat, id: string): DreamProblem | undefined {
    const { horn } = this.rules;
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.room.stands(seat, horn, horn.reach + REACH_SLACK)) return 'away';
    const word = wordOf(this.rules, id);
    if (!word) return 'shut';
    return word.quest !== undefined && !seat.quests.done.includes(word.quest) ? 'shut' : undefined;
  }

  /** The water in the dream of a player: nothing if there is none. */
  water(id: string): { area: AreaId; habitat: string; wait?: number } | undefined {
    const dream = this.dreams.get(id);
    return dream && dreamWater(this.rules, dream.word, this.now() - dream.at);
  }

  /** A fish has been landed in one of these waters: its dream is hung up over his eye. */
  landed(seat: Seat, habitat: string): void {
    const word = this.rules.words.find((one) => one.habitat === habitat);
    const words = this.words(seat);
    if (!word || words.includes(word.id)) return;
    const now = [...words, word.id];
    this.dreamt.set(seat.id, now);
    const record = { ...newQuest(DREAMS_RECORD), found: now };
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.tell(seat, { type: 'dreamt', words: now });
    this.changed(seat);
  }

  /** Once a second: a dream that is over lets go of whoever is in it, but not of a fish on their line. */
  tick(): void {
    for (const [id, { at }] of this.dreams) {
      if (dreamLeft(this.rules, this.now() - at) !== undefined) continue;
      const seat = this.room.seat(id);
      if (seat?.host.busy) continue;
      this.dreams.delete(id);
      if (!seat) continue;
      this.tell(seat, { type: 'woke' });
      this.wake(seat);
    }
  }

  private tell(seat: Seat, message: DreamMessage): void {
    this.room.send(seat, ROOM.within, message);
  }
}
