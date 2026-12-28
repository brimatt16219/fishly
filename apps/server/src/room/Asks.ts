import type { OrdinaryWeather } from '@fishly/content';
import {
  type AskMessage,
  type AskProblem,
  type BookRecord,
  type QuestRecord,
  ROOM,
  readAskRequest,
} from '@fishly/shared';
import type { Around } from './around.ts';
import { CardIndex } from './CardIndex.ts';
import type { Seat } from './IslandRoom.ts';
import { Nuisance } from './Nuisance.ts';
import { Own } from './Own.ts';
import { RootWindow } from './RootWindow.ts';

export interface AsksHost {
  /** Seconds on a clock that only goes forward, and milliseconds since 1970. */
  now(): number;
  wall(): number;
  hour(): number;
  /** From 0 up to 1. */
  roll(): number;
  seed(): number;
  roomOf(seat: Seat): string | undefined;
  /** On their feet and out of doors. */
  isOut(seat: Seat): boolean;
  book(seat: Seat): Iterable<BookRecord>;
  quest(seat: Seat, id: string): QuestRecord | undefined;
  /** The hidden places they have found. */
  places(seat: Seat): readonly string[];
  /** Pays for a record that has grown, with it, and gives the coins. */
  pay(seat: Seat, record: QuestRecord, prize: { coins: number; xp: number }): number;
  /** What a player of their level earns in an hour. */
  wage(seat: Seat): { coins: number; xp: number };
  did(seat: Seat, act: 'card' | 'daft', count: number): void;
  /** Why the sky cannot be this one now, if it cannot. With `do`, it is from now on if it can. */
  sky(weather: OrdinaryWeather, how: 'look' | 'do'): AskProblem | undefined;
  nameOf(seat: Seat): string;
}

/** What each of the three is given of the room. */
export interface AskTools {
  room: Around;
  host: AsksHost;
  own: Own;
  tell(seat: Seat, message: AskMessage): void;
}

/**
 * The cards of the Lending Rocks, Nuisance and the window of the root in one room, over one
 * channel. Each has a file of its own, and all of them draw their answers through `Own`.
 */
export class Asks {
  private readonly tools: AskTools;
  readonly cards: CardIndex;
  readonly beast: Nuisance;
  readonly window: RootWindow;

  constructor(room: Around, host: AsksHost) {
    const own = new Own(room, () => host.seed());
    const tell = (seat: Seat, message: AskMessage) => room.send(seat, ROOM.asks, message);
    this.tools = { room, host, own, tell };
    this.cards = new CardIndex(this.tools);
    this.beast = new Nuisance(this.tools);
    this.window = new RootWindow(this.tools);
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.tools.own.arrived(seat, quests);
    this.cards.arrived(seat, quests);
    this.beast.arrived(seat, quests);
    this.window.arrived(seat, quests);
    this.greet(seat);
  }

  /** Tells a page how things stand, after a dropped connection as well. */
  greet(seat: Seat): void {
    this.beast.greet(seat);
    this.window.show(seat);
  }

  left(seat: Seat): void {
    this.tools.own.left(seat);
    this.cards.left(seat);
    this.beast.left(seat);
    this.window.left(seat);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readAskRequest(raw);
    if (!request) return;
    const { type } = request;
    const about =
      type === 'cards' || type === 'name' ? 'cards' : type === 'daft' ? 'beast' : 'window';
    const problem = this.tools.room.isTrading(seat) ? 'trading' : this.handle(seat, request);
    if (problem) this.tools.tell(seat, { type: 'refused', about, problem });
  }

  private handle(
    seat: Seat,
    request: NonNullable<ReturnType<typeof readAskRequest>>,
  ): AskProblem | undefined {
    switch (request.type) {
      case 'cards':
        return this.cards.open(seat);
      case 'name':
        return this.cards.name(seat, request.fish);
      case 'daft':
        return this.beast.begin(seat, request.size);
      case 'window':
        return this.window.open(seat);
      case 'shut':
        return this.window.shut(seat, request.panes);
      case 'pick':
        return this.window.pick(seat, request.drop);
    }
  }
}
