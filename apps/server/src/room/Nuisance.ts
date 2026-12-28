import type { DaftSize, DaftTask } from '@fishly/content';
import {
  type AskProblem,
  calendarDay,
  DAFT_RECORD,
  type DaftKept,
  type DaftTurn,
  type DaftWatch,
  daftLook,
  daftTasks,
  daftTurn,
  newQuest,
  newWatch,
  type QuestRecord,
  readDaft,
  writeDaft,
} from '@fishly/shared';
import type { AskTools } from './Asks.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from it, in metres. */
const SLACK = 0.6;

/** Somebody who is doing what it wants. */
interface Play {
  turn: number;
  size: DaftSize;
  tasks: readonly DaftTask[];
  at: number;
  watch: DaftWatch;
  /** On the room's clock. */
  until: number;
  looked: number;
}

/**
 * Nuisance in one room (`packages/shared/src/daft.ts`). It is in one place for everybody by the
 * clock on the wall, and wants other things of each. Whoever plays keeps their place through a
 * reload, as that is known by the player and not by the page. It pays once a turn.
 */
export class Nuisance {
  private readonly tools: AskTools;
  private readonly kept = new Map<string, DaftKept>();
  /** By player. */
  private readonly plays = new Map<string, Play>();
  /** The turn on which it lost interest in somebody. */
  private readonly bored = new Map<string, number>();
  private told: string | undefined;
  /** For development: how much later than the wall it goes by, in milliseconds. */
  private shift = 0;

  constructor(tools: AskTools) {
    this.tools = tools;
  }

  private get rules() {
    return this.tools.room.content.daft;
  }

  private get turn(): DaftTurn {
    return daftTurn(this.rules, this.tools.host.wall() + this.shift);
  }

  private spotOf({ spot }: DaftTurn) {
    return spot === undefined ? undefined : this.rules.spots[spot];
  }

  arrived(seat: Seat, quests: readonly QuestRecord[]): void {
    this.kept.set(seat.id, readDaft(quests.find(({ quest }) => quest === DAFT_RECORD)));
  }

  left({ id }: Seat): void {
    this.kept.delete(id);
  }

  greet(seat: Seat): void {
    this.tellWhere(seat, this.turn);
    const play = this.plays.get(keyOf(seat));
    if (play) this.tellWants(seat, play);
  }

  private tellWhere(seat: Seat, { spot, left }: DaftTurn): void {
    this.tools.tell(seat, { type: 'beast', ...(spot !== undefined && { spot }), left });
  }

  private tellWants(seat: Seat, { tasks, at, until }: Play): void {
    const task = tasks[at];
    if (!task) return;
    const left = Math.max(0, until - this.tools.host.now());
    this.tools.tell(seat, { type: 'wants', task: task.id, at, of: tasks.length, left });
  }

  // ------------------------------------------------------------ playing

  begin(seat: Seat, size: DaftSize): AskProblem | undefined {
    const now = this.turn;
    const spot = this.spotOf(now);
    if (!spot || !this.tools.host.isOut(seat)) return 'away';
    const { x, z } = seat.placed;
    if (Math.hypot(spot.x - x, spot.z - z) > this.rules.reach + SLACK) return 'away';
    const key = keyOf(seat);
    if (this.plays.has(key)) return undefined;
    const kept = this.of(seat);
    if (kept.turn === now.turn || this.bored.get(key) === now.turn) return 'had';
    if (kept.today >= this.rules.daily) return 'full';
    const seed = this.tools.own.seedOf(seat, 'daft');
    const play: Play = {
      turn: now.turn,
      size,
      tasks: daftTasks(this.rules, seed, now.turn, size),
      at: 0,
      watch: newWatch(),
      until: this.tools.host.now() + this.rules.within,
      looked: this.tools.host.now(),
    };
    this.plays.set(key, play);
    this.tellWants(seat, play);
    return undefined;
  }

  /** Somebody waved, bowed or danced. */
  emoted(seat: Seat, emote: string): void {
    const play = this.plays.get(keyOf(seat));
    if (play) play.watch.did = emote;
  }

  /** A few times a second. */
  tick(): void {
    const now = this.turn;
    const where = `${now.turn} ${now.spot}`;
    if (where !== this.told) {
      this.told = where;
      for (const seat of this.tools.room.seats()) this.tellWhere(seat, now);
    }
    if (this.plays.size === 0) return;
    const seats = new Map([...this.tools.room.seats()].map((seat) => [keyOf(seat), seat]));
    for (const [key, play] of this.plays) this.look(key, play, now, seats.get(key));
  }

  private look(key: string, play: Play, turn: DaftTurn, seat: Seat | undefined): void {
    const now = this.tools.host.now();
    const spot = this.rules.spots[play.turn % this.rules.spots.length];
    const task = play.tasks[play.at];
    // It stays for whoever it is laughing at, even if its time is up.
    if (!spot || !task || now >= play.until || turn.turn > play.turn + 1) {
      this.loseInterest(key, play, seat);
      return;
    }
    // While their page loads again only the time goes by.
    if (!seat) {
      play.looked = now;
      return;
    }
    const { x, z, facing } = seat.placed;
    const away = Math.hypot(spot.x - x, spot.z - z);
    if (!this.tools.host.isOut(seat) || away > this.rules.leash) {
      this.loseInterest(key, play, seat);
      return;
    }
    const still = (performance.now() - (seat.stillSince ?? 0)) / 1000;
    const passed = now - play.looked;
    play.looked = now;
    if (!daftLook(this.rules, task, play.watch, spot, { x, z, facing, still }, passed)) return;
    play.at++;
    if (play.at >= play.tasks.length) {
      this.plays.delete(key);
      this.laugh(seat, play);
      return;
    }
    play.watch = newWatch();
    play.until = now + this.rules.within;
    this.tellWants(seat, play);
  }

  private loseInterest(key: string, { turn }: Play, seat: Seat | undefined): void {
    this.plays.delete(key);
    this.bored.set(key, turn);
    if (seat) this.tools.tell(seat, { type: 'bored' });
  }

  private laugh(seat: Seat, { size, turn }: Play): void {
    const { host } = this.tools;
    const kept = this.of(seat);
    const now = { ...kept, laughs: kept.laughs + 1, turn, today: kept.today + 1 };
    this.kept.set(seat.id, now);
    const { share } = this.rules.asks[size];
    const wage = host.wage(seat);
    const prize = {
      coins: Math.max(1, Math.round(wage.coins * share)),
      xp: Math.max(1, Math.round(wage.xp * share)),
    };
    const record = { ...newQuest(DAFT_RECORD), count: now.laughs, found: writeDaft(now) };
    const coins = host.pay(seat, record, prize);
    this.tools.tell(seat, { type: 'laughed', coins, xp: prize.xp });
    host.did(seat, 'daft', 1);
  }

  private of(seat: Seat): DaftKept {
    const kept = this.kept.get(seat.id) ?? readDaft();
    const day = calendarDay(this.tools.host.wall());
    return kept.day === day ? kept : { ...kept, day, today: 0 };
  }

  // ------------------------------------------------------------ for development

  /** Has it turn up now, at one of its spots. */
  force(spot: number): void {
    const { every, spots } = this.rules;
    const wall = this.tools.host.wall();
    // The next turn that is at that spot, from its beginning.
    let turn = Math.floor((wall + this.shift) / 1000 / every) + 1;
    while (turn % spots.length !== spot % spots.length) turn++;
    this.shift = turn * every * 1000 - wall;
  }
}

/** The same before and after a page is loaded again, for whoever is saved. */
const keyOf = (seat: Seat): string => seat.playerId ?? seat.id;
