import {
  type DraughtsEnd,
  type DraughtsGame,
  type DraughtsMessage,
  type DraughtsProblem,
  type DraughtsRequest,
  type DraughtsSide,
  type DraughtsView,
  houseMove,
  newGame,
  playMove,
  ROOM,
  readDraughtsRequest,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** Somebody at a board, known by their player, so that a page opened afresh finds its game. */
interface Player {
  key: string;
  name: string;
}

interface Table {
  /** By side. Nothing for the townsperson. */
  players: [Player | undefined, Player | undefined];
  game: DraughtsGame;
  last?: number[];
  /** When the move has to be made by, and when the townsperson makes theirs. */
  until: number;
  house: number;
}

export interface DraughtsParts {
  /** Seconds on a clock that only goes forward. */
  now: () => number;
  /** Numbers from 0 to 1: who begins, and what the townsperson does. */
  draw: () => number;
  /** A game was played to its end on the board. */
  played: (seat: Seat) => void;
}

/** How a game ended is kept so long for somebody who is not here to see it. */
const KEPT_SECONDS = 600;

/**
 * The draughts board on the green (`packages/content/src/draughts.ts`). The room holds every
 * game and every rule; a page only asks, and is shown the board. Several games may go on at
 * the one table. Nothing is staked, nothing is won, and nothing is saved: a game lives as long
 * as the room does, and through a dropped connection as long as its clock runs.
 */
export class Draughts {
  private readonly room: Around;
  private readonly parts: DraughtsParts;
  private readonly tables = new Map<string, Table>();
  /** Who waits for somebody to play with, by player, who has waited longest first. */
  private waiting: string[] = [];
  private readonly ended = new Map<string, { view: DraughtsView; until: number }>();

  constructor(room: Around, parts: DraughtsParts) {
    this.room = room;
    this.parts = parts;
  }

  private get rules() {
    return this.room.content.draughts;
  }

  private keyOf(seat: Seat): string {
    return seat.playerId ?? seat.id;
  }

  private seatOf(key: string): Seat | undefined {
    for (const seat of this.room.seats()) if (this.keyOf(seat) === key) return seat;
    return undefined;
  }

  private tell(seat: Seat, message: DraughtsMessage): void {
    this.room.send(seat, ROOM.draughts, message);
  }

  /** Shows somebody who waits at the board, and their own game. */
  greet(seat: Seat): void {
    const key = this.keyOf(seat);
    if (this.waiting.length > 0) this.tellWaiting(seat);
    const table = this.tables.get(key);
    if (table) this.tell(seat, { type: 'game', game: this.viewOf(table, key) });
    const over = this.ended.get(key);
    this.ended.delete(key);
    if (over && over.until > this.parts.now()) this.tell(seat, { type: 'game', game: over.view });
  }

  left(seat: Seat): void {
    this.stopWaiting(this.keyOf(seat));
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readDraughtsRequest(raw);
    if (!request) return;
    const problem = this.handle(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, request: DraughtsRequest): DraughtsProblem | undefined {
    const { room, rules } = this;
    const key = this.keyOf(seat);
    const table = this.tables.get(key);
    if (request.type === 'stop') {
      this.stopWaiting(key);
      return undefined;
    }
    if (request.type === 'giveUp') {
      if (table) this.end(table, table.players[0]?.key === key ? 1 : 0, 'gaveUp');
      return undefined;
    }
    if (!room.stands(seat, rules, rules.reach + 0.5)) return 'away';
    if (request.type === 'move') return table ? this.move(table, key, request.path) : 'move';
    if (table || !seat.host.idle || room.isTrading(seat)) return 'busy';
    if (request.type === 'house') {
      this.stopWaiting(key);
      this.begin(seat);
      return undefined;
    }
    // Somebody who waits already, unless one of the two has blocked the other.
    const other = this.waiting
      .map((one) => this.seatOf(one))
      .find((one) => one && one !== seat && !room.apart(seat, one));
    if (other) this.begin(seat, other);
    else if (!this.waiting.includes(key)) {
      this.waiting.push(key);
      this.showWaiting();
    }
    return undefined;
  }

  private begin(seat: Seat, other?: Seat): void {
    const player = (one: Seat): Player => ({
      key: this.keyOf(one),
      name: this.room.player(one.id)?.name || 'Somebody',
    });
    const isFirst = this.parts.draw() < 0.5;
    const [a, b] = [player(seat), other && player(other)];
    const table: Table = {
      players: isFirst ? [a, b] : [b, a],
      game: newGame(),
      until: 0,
      house: 0,
    };
    for (const one of table.players) if (one) this.tables.set(one.key, table);
    const before = this.waiting.length;
    this.waiting = this.waiting.filter((key) => key !== a.key && key !== b?.key);
    if (this.waiting.length !== before) this.showWaiting();
    this.nextTurn(table);
    this.show(table);
  }

  private nextTurn(table: Table): void {
    const { seconds, house } = this.rules;
    const now = this.parts.now();
    const isHouse = table.players.includes(undefined);
    table.until = now + (isHouse ? seconds.house : seconds.player);
    table.house = now + house.thinks * (0.7 + this.parts.draw() * 0.8);
  }

  private move(table: Table, key: string, path: number[]): DraughtsProblem | undefined {
    if (table.players[table.game.turn]?.key !== key) return 'move';
    return this.play(table, path) ? undefined : 'move';
  }

  private play(table: Table, path: number[]): boolean {
    const next = playMove(table.game, path, this.rules.quiet);
    if (!next) return false;
    table.game = next;
    table.last = path;
    if (next.won !== undefined) this.end(table, next.won, 'board');
    else {
      this.nextTurn(table);
      this.show(table);
    }
    return true;
  }

  private viewOf(table: Table, key: string): DraughtsView {
    const { players, game, last } = table;
    const side: DraughtsSide = players[0]?.key === key ? 0 : 1;
    const against = players[side === 0 ? 1 : 0]?.name;
    return {
      side,
      ...(against !== undefined && { against }),
      board: game.board,
      turn: game.turn,
      ...(last && { last }),
      left: Math.max(0, Math.round(table.until - this.parts.now())),
    };
  }

  private show(table: Table): void {
    for (const player of table.players) {
      const seat = player && this.seatOf(player.key);
      if (seat) this.tell(seat, { type: 'game', game: this.viewOf(table, player.key) });
    }
  }

  private end(table: Table, won: DraughtsSide | 'nobody', how: DraughtsEnd): void {
    table.players.forEach((player, side) => {
      if (!player) return;
      this.tables.delete(player.key);
      const view: DraughtsView = {
        ...this.viewOf(table, player.key),
        left: 0,
        over: { how, ...(won !== 'nobody' && { won: won === side }) },
      };
      const seat = this.seatOf(player.key);
      if (seat) {
        this.tell(seat, { type: 'game', game: view });
        if (how === 'board') this.parts.played(seat);
      }
      // Whoever has lost their connection sees it when they are back.
      if (!seat || seat.held) {
        this.ended.set(player.key, { view, until: this.parts.now() + KEPT_SECONDS });
      }
    });
  }

  private stopWaiting(key: string): void {
    if (!this.waiting.includes(key)) return;
    this.waiting = this.waiting.filter((one) => one !== key);
    this.showWaiting();
  }

  private tellWaiting(seat: Seat): void {
    const key = this.keyOf(seat);
    const mine = this.waiting.includes(key);
    const other = this.waiting
      .map((one) => this.seatOf(one))
      .find((one) => one && one !== seat && !this.room.apart(seat, one));
    const waits = other && (this.room.player(other.id)?.name || 'Somebody');
    this.tell(seat, { type: 'table', ...(waits && { waits }), ...(mine && { mine }) });
  }

  /** Everybody ashore may see that somebody waits at the board. It changes seldom. */
  private showWaiting(): void {
    for (const seat of this.room.seats()) this.tellWaiting(seat);
  }

  /** A few times a second: the clocks, the townsperson, and whoever walked off while they waited. */
  tick(): void {
    const now = this.parts.now();
    const { rules } = this;
    for (const table of new Set(this.tables.values())) {
      const { turn } = table.game;
      if (now >= table.until) this.end(table, turn === 0 ? 1 : 0, 'clock');
      else if (!table.players[turn] && now >= table.house) {
        const path = houseMove(table.game.board, turn, rules.house.looks, this.parts.draw);
        if (path) this.play(table, path);
      }
    }
    for (const key of [...this.waiting]) {
      const seat = this.seatOf(key);
      if (!seat || !this.room.stands(seat, rules, rules.leaves)) this.stopWaiting(key);
    }
    for (const [key, { until }] of this.ended) if (until <= now) this.ended.delete(key);
  }

  /** For development: another board for this player's game, with their side to move. */
  choose(seat: Seat, board: string): void {
    const key = this.keyOf(seat);
    const table = this.tables.get(key);
    if (!table || !/^[.oOxX]{32}$/.test(board)) return;
    const turn: DraughtsSide = table.players[0]?.key === key ? 0 : 1;
    table.game = { board, turn, quiet: 0, seen: new Map() };
    delete table.last;
    this.nextTurn(table);
    this.show(table);
  }
}
