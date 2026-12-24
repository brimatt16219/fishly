import type { LampRules, Weather } from '@fishly/content';
import {
  burning,
  flameSeconds,
  isQuick,
  LAMPS_RECORD,
  type LampMessage,
  type LampProblem,
  type LampRecord,
  type LampRun,
  lampLit,
  lampsOf,
  newQuest,
  type QuestRecord,
  ROOM,
  readLampRecord,
  readLampRequest,
  startRound,
  townLit,
  writeLampRecord,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from what they reach for, in metres. */
const REACH_SLACK = 0.5;
/** The flame lasts this much longer here than on the page, for a word that is on its way. */
const LATE = 0.6;
const MINUTE = 60_000;

/** What the room does when something comes of a round. */
export interface LampEvents {
  /** Somebody carries a flame, or no longer does, for all to see. */
  carries(seat: Seat, flame: boolean): void;
  /** All nine, in one round: a quest may be waiting for it, and a wage may be due. */
  whole(seat: Seat, wage: { coins: number; xp: number } | undefined, record: QuestRecord): void;
}

/**
 * The lamplighter's round of Lanternquay, as the room keeps it. Rounds are each
 * player's own; the lamps burn for everybody, and with all nine alight fish bite
 * sooner round the island.
 */
export class LampRound {
  private readonly room: Around;
  private readonly now: () => number;
  private readonly weather: () => Weather;
  private readonly events: LampEvents;
  private readonly runs = new Map<string, LampRun>();
  private readonly records = new Map<string, LampRecord>();
  /** Until when each lamp burns, by its place in the list. */
  private readonly until = new Map<number, number>();

  constructor(room: Around, now: () => number, weather: () => Weather, events: LampEvents) {
    this.room = room;
    this.now = now;
    this.weather = weather;
    this.events = events;
  }

  private get rules(): LampRules {
    return this.room.content.lamps;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.records.set(seat.id, readLampRecord(quests.find(({ quest }) => quest === LAMPS_RECORD)));
    this.greet(seat);
  }

  /** Tells a page how its player stands, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    this.tell(seat, { type: 'best', best: this.seconds(this.records.get(seat.id)?.best) });
    const run = this.runs.get(seat.id);
    if (run) this.show(seat, run);
  }

  left(seat: Seat): void {
    this.runs.delete(seat.id);
    this.records.delete(seat.id);
  }

  /** Whether a player has ever walked a quick round. */
  isQuick(seat: Seat): boolean {
    return isQuick(this.rules, this.records.get(seat.id)?.best);
  }

  /** The lamps that burn now, as the bits of a number. */
  get burning(): number {
    return burning(this.until, this.now());
  }

  /** Seconds that each lamp still burns, by its place in the list. */
  get remaining(): Record<number, number> {
    const now = this.now();
    return Object.fromEntries(
      [...this.until].filter(([, end]) => end > now).map(([lamp, end]) => [lamp, end - now]),
    );
  }

  /** Lamps that burnt in the sea before this one burn on. */
  add(lamps: Readonly<Record<number, number>>): void {
    for (const [lamp, seconds] of Object.entries(lamps)) {
      const at = Number(lamp);
      if (!lampsOf(this.rules)[at]) continue;
      const end = this.now() + Math.min(seconds, this.rules.burns);
      this.until.set(at, Math.max(end, this.until.get(at) ?? 0));
    }
  }

  /** How long a wait is in one of the island's own waters while the whole town is lit. */
  wait(area: string): number | undefined {
    return area === this.rules.area && townLit(this.rules, this.burning)
      ? this.rules.wait
      : undefined;
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readLampRequest(raw);
    if (!request) return;
    if (request.type === 'leave') {
      this.end(seat, true);
      return;
    }
    const problem = request.type === 'take' ? this.take(seat) : this.light(seat, request.lamp);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  /** Whether a player is about on the island with their hands free. */
  private isAbout(seat: Seat): boolean {
    const line = this.room.player(seat.id)?.line ?? 'stowed';
    const isFree = line === 'stowed' && !seat.host.busy && !this.room.isHeld(seat);
    return isFree && !seat.aboard && !seat.inside;
  }

  private take(seat: Seat): LampProblem | undefined {
    const { start } = this.rules;
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.isAbout(seat)) return 'busy';
    if (!this.room.stands(seat, start, start.reach + REACH_SLACK)) return 'away';
    const run = startRound(this.rules, this.now(), this.weather());
    this.runs.set(seat.id, run);
    this.events.carries(seat, true);
    this.show(seat, run);
    return undefined;
  }

  private light(seat: Seat, at: number): LampProblem | undefined {
    const lamp = lampsOf(this.rules)[at];
    if (!lamp) return 'unknown';
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.isAbout(seat)) return 'busy';
    if (!this.room.stands(seat, lamp, lamp.reach + REACH_SLACK)) return 'away';
    const isTenth = at === this.rules.lamps.length;
    if (isTenth && !seat.quests.places.includes(this.rules.tenth.found)) return 'unknown';
    const run = this.runs.get(seat.id);
    const kept = run && { ...run, until: run.until + LATE };
    const next = lampLit(this.rules, kept, at, this.now(), this.weather());
    if ('problem' in next) return next.problem;
    this.until.set(at, this.now() + this.rules.burns);
    this.runs.set(seat.id, next.run);
    this.show(seat, next.run);
    if (next.whole) this.finish(seat, next.run);
    return undefined;
  }

  /** All nine: the time counts, and there is a wage in it if the last is long enough ago. */
  private finish(seat: Seat, run: LampRun): void {
    const { pay, every, tenth, lamps } = this.rules;
    const before = this.records.get(seat.id) ?? { rounds: 0 };
    const took = Math.max(1, Math.round((this.now() - run.from) * 1000));
    const best = Math.min(took, before.best ?? took);
    const wall = Date.now();
    const rest = (before.paidAt ?? 0) + every * MINUTE - wall;
    const extra = run.lit.includes(lamps.length) ? tenth.coins : 0;
    const wage = rest <= 0 ? { coins: pay.coins + extra, xp: pay.xp } : undefined;
    const paidAt = wage ? wall : before.paidAt;
    const record: LampRecord = {
      rounds: before.rounds + 1,
      best,
      ...(paidAt !== undefined && { paidAt }),
    };
    this.records.set(seat.id, record);
    this.runs.delete(seat.id);
    this.events.carries(seat, false);
    this.tell(seat, {
      type: 'done',
      seconds: took / 1000,
      coins: wage?.coins ?? 0,
      xp: wage?.xp ?? 0,
      quick: isQuick(this.rules, took),
      ...(before.best !== undefined && { best: before.best / 1000 }),
      ...(!wage && { rest: Math.ceil(rest / MINUTE) }),
    });
    this.events.whole(seat, wage, {
      ...newQuest(LAMPS_RECORD),
      count: record.rounds,
      found: writeLampRecord(record),
    });
    if (best !== before.best) this.tell(seat, { type: 'best', best: this.seconds(best) });
  }

  /** A few times a second: flames that have burnt down, and those of players who went elsewhere. */
  tick(): void {
    for (const [id, run] of this.runs) {
      const seat = this.room.seat(id);
      if (!seat) this.runs.delete(id);
      else if (this.now() > run.until + LATE || !this.isAbout(seat)) this.end(seat);
    }
  }

  private end(seat: Seat, put = false): void {
    const run = this.runs.get(seat.id);
    if (!run) return;
    this.runs.delete(seat.id);
    this.events.carries(seat, false);
    this.tell(seat, { type: 'out', lit: run.lit.length, ...(put && { put }) });
  }

  private show(seat: Seat, run: LampRun): void {
    this.tell(seat, {
      type: 'round',
      left: Math.max(0, run.until - this.now()),
      whole: flameSeconds(this.rules, this.weather()),
      since: this.now() - run.from,
      lit: run.lit,
    });
  }

  private seconds(milliseconds: number | undefined): number | undefined {
    return milliseconds === undefined ? undefined : milliseconds / 1000;
  }

  private tell(seat: Seat, message: LampMessage): void {
    this.room.send(seat, ROOM.lamps, message);
  }
}
