import type { GrabMark, GrabRules } from '@fishly/content';
import {
  cornersRest,
  drawCorner,
  drawLoad,
  drawMark,
  FROM_BOAT,
  GRAB_RECORD,
  type GrabDraw,
  type GrabMessage,
  type GrabProblem,
  type GrabRecord,
  GrabRun,
  type GrabWon,
  newQuest,
  plainParts,
  type QuestRecord,
  ROOM,
  readGrabRecord,
  readGrabRequest,
  streamSeed,
  wonOf,
  worthOf,
  writeGrabRecord,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from what they reach for, in metres. */
const REACH_SLACK = 0.5;
/** And their boat, which drifts while the grab is down. */
const DRIFTS = 12;
const MINUTE = 60_000;
/** What comes up around a chest from the bottom of the sea. */
const AROUND_A_CHEST = ['boot', 'chest', 'tin'] as const;

/** What went into the bag of what was won. */
export interface GrabPaid {
  coins: number;
  bait: Readonly<Record<string, number>>;
  stock: Readonly<Record<string, number>>;
  /** The kinds of the fish. */
  fish: readonly string[];
}

/** What the room does when something comes of a haul. */
export interface GrabEvents {
  seed: () => number;
  /** Milliseconds since 1970. */
  wall: () => number;
  /** What an hour of fishing brings a player where they fish. */
  hour: (seat: Seat) => { coins: number; xp: number };
  /** The rod in their hand: what it holds in kilograms, and how many times a haul counts on it. */
  rod: (seat: Seat) => { strength: number; hauls: number };
  /** Where the boat they are aboard lies. */
  boatOf: (seat: Seat) => { x: number; z: number } | undefined;
  /** Pays a haul with its record, in one write, and says what went in. */
  pay: (
    seat: Seat,
    record: QuestRecord,
    won: GrabWon,
    stock: Readonly<Record<string, number>>,
    seed: number,
  ) => GrabPaid;
  /** Keeps the record alone. */
  keep: (seat: Seat, record: QuestRecord) => void;
  did: (seat: Seat, act: 'haul' | 'map' | 'chest') => void;
}

interface Run {
  at: string;
  run: GrabRun;
}

/** The cranes of Lashings, the maps and the chests, as the room keeps them. Each haul is one player's own. */
export class Grab {
  private readonly room: Around;
  private readonly now: () => number;
  private readonly events: GrabEvents;
  private readonly runs = new Map<string, Run>();
  private readonly records = new Map<string, GrabRecord>();

  constructor(room: Around, now: () => number, events: GrabEvents) {
    this.room = room;
    this.now = now;
    this.events = events;
  }

  private get rules(): GrabRules {
    return this.room.content.grab;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.records.set(seat.id, readGrabRecord(quests.find(({ quest }) => quest === GRAB_RECORD)));
    this.greet(seat);
  }

  /** On joining and after a dropped connection. A haul that was under way then is lost, and lies down there again. */
  greet(seat: Seat): void {
    this.runs.delete(seat.id);
    this.tell(seat, { type: 'standing', ...this.standing(seat) });
  }

  left(seat: Seat): void {
    this.runs.delete(seat.id);
    this.records.delete(seat.id);
  }

  private recordOf(seat: Seat): GrabRecord {
    return this.records.get(seat.id) ?? readGrabRecord(undefined);
  }

  private markOf(record: GrabRecord): GrabMark | undefined {
    return this.rules.marks.find(({ id }) => id === record.map);
  }

  private standing(seat: Seat) {
    const record = this.recordOf(seat);
    const mark = this.markOf(record);
    const rest = Math.ceil(cornersRest(this.rules, record, this.events.wall()) / MINUTE);
    const { hauls, corners, chests } = record;
    return {
      ...{ hauls, corners, chests },
      ...(mark && {
        map: { name: mark.name, x: mark.x, z: mark.z, atSea: mark.island === undefined },
      }),
      ...(rest > 0 && { rest }),
    };
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readGrabRequest(raw);
    if (!request) return;
    let problem: GrabProblem | undefined;
    if (request.type === 'haul') problem = this.begin(seat, request.at);
    else if (request.type === 'lay') problem = this.lay(seat);
    else if (request.type === 'dig') problem = this.dig(seat);
    else if (request.type === 'leave') this.runs.delete(seat.id);
    else {
      const run = this.runs.get(seat.id)?.run;
      const { hand, held, step } = request;
      const now = this.now();
      if (run && !run.hear(hand, held, step, now)) {
        this.tell(seat, { type: 'grips', grips: run.grips, step: run.stepAt(now) });
      }
    }
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  /** Whether a player's hands are free. Who hauls from a boat may stay at its helm. */
  private isFree(seat: Seat, mayHelm = false): boolean {
    const line = this.room.player(seat.id)?.line ?? 'stowed';
    return (
      line === 'stowed' &&
      !seat.host.busy &&
      !this.room.isHeld(seat) &&
      (mayHelm || !this.room.isAtHelm(seat))
    );
  }

  private begin(seat: Seat, at: string): GrabProblem | undefined {
    if (this.room.isTrading(seat)) return 'trading';
    if (this.runs.has(seat.id) || !this.isFree(seat, at === FROM_BOAT)) return 'busy';
    const found = at === FROM_BOAT ? this.fromBoat(seat) : this.fromCrane(seat, at);
    if (typeof found === 'string') return found;
    const { ready } = this.rules.tray;
    this.runs.set(seat.id, { at, run: new GrabRun(this.rules, found, this.now() + ready) });
    this.tell(seat, { type: 'haul', at, ready, ...found });
    return undefined;
  }

  private load(seat: Seat, count: number, hard: number): GrabDraw {
    const { grab, grabOdds } = this.room.content;
    const seed = this.events.seed();
    const now = this.events.wall();
    const load = drawLoad(grab, grabOdds, this.recordOf(seat), { count, now, seed });
    // The swing has a seed of its own: from it a page must not be able to tell what is drawn.
    return { load, hard, seed: streamSeed(seed, 'swing') };
  }

  private fromCrane(seat: Seat, at: string): GrabDraw | GrabProblem {
    const crane = this.rules.cranes.find(({ id }) => id === at);
    if (!crane) return 'unknown';
    if (!this.room.stands(seat, crane, crane.reach + REACH_SLACK)) return 'away';
    if ((crane.strength ?? 0) > this.events.rod(seat).strength) return 'weak';
    return this.load(seat, crane.things, crane.hard);
  }

  /** From their boat: a chest where their map has its cross, or whatever lies in the Dregs. */
  private fromBoat(seat: Seat): GrabDraw | GrabProblem {
    const { grounds, hoist } = this.rules;
    const mark = this.markOf(this.recordOf(seat));
    if (mark && !mark.island && this.isBoatBy(seat, mark, hoist + REACH_SLACK)) {
      return { load: AROUND_A_CHEST, hard: 0, seed: this.events.seed() };
    }
    const isBy = grounds.at.some((spot) => this.isBoatBy(seat, spot, grounds.reach + REACH_SLACK));
    return isBy ? this.load(seat, grounds.things, grounds.hard) : 'away';
  }

  private isBoatBy(seat: Seat, spot: { x: number; z: number }, within: number): boolean {
    const boat = this.events.boatOf(seat);
    return boat !== undefined && Math.hypot(boat.x - spot.x, boat.z - spot.z) <= within;
  }

  /** Whether whoever hauls still stands where they began. */
  private isStillAt(seat: Seat, at: string): boolean {
    if (at !== FROM_BOAT) {
      const crane = this.rules.cranes.find(({ id }) => id === at);
      return crane !== undefined && this.room.stands(seat, crane, crane.reach + 1);
    }
    const { grounds, hoist, marks } = this.rules;
    return (
      grounds.at.some((spot) => this.isBoatBy(seat, spot, grounds.reach + DRIFTS)) ||
      marks.some((mark) => !mark.island && this.isBoatBy(seat, mark, hoist + DRIFTS))
    );
  }

  /** A few times a second: the trays that are up, and players who went elsewhere. */
  tick(): void {
    for (const [id, { at, run }] of this.runs) {
      const seat = this.room.seat(id);
      if (!seat) {
        this.runs.delete(id);
        continue;
      }
      if (!this.isFree(seat, at === FROM_BOAT) || !this.isStillAt(seat, at)) {
        this.runs.delete(id);
        this.tell(seat, { type: 'refused', problem: 'away' });
        continue;
      }
      const tray = run.settle(this.now());
      if (!tray) continue;
      this.runs.delete(id);
      this.finish(seat, wonOf(tray), tray.up >= 1);
    }
  }

  private finish(seat: Seat, won: readonly string[], up: boolean): void {
    if (won.length === 0) {
      const nothing = { coins: 0, xp: 0, bait: {}, stock: {}, fish: [], kept: [] };
      this.tell(seat, { type: 'end', up, ...nothing });
      return;
    }
    const before = this.recordOf(seat);
    const seed = this.events.seed();
    // Only a corner that they may have: the map may have been laid since on another page.
    const isCorner = won.includes('corner') && before.corners.length < this.rules.corners;
    const corner = isCorner ? drawCorner(this.rules, before.corners, seed) : undefined;
    const isChest = won.includes('chest') && before.map !== undefined;
    const { map, ...rest } = before;
    const after: GrabRecord = {
      ...rest,
      hauls: before.hauls + 1,
      corners: corner === undefined ? before.corners : [...before.corners, corner],
      since: corner === undefined ? before.since + 1 : 0,
      ...(!isChest && map !== undefined && { map }),
      ...(isChest && { chests: before.chests + 1, openedAt: this.events.wall() }),
    };
    const kept = won.filter((id) => id !== 'chest' || isChest);
    const worth = worthOf(this.rules, kept, this.events.hour(seat), this.events.rod(seat).hauls);
    const stock = plainParts(this.room.content, worth.parts, seed);
    this.records.set(seat.id, after);
    const paid = this.events.pay(seat, this.saved(after), worth, stock, seed);
    this.tell(seat, {
      type: 'end',
      ...{ up, kept, xp: worth.xp, ...paid },
      ...(corner !== undefined && { corner }),
    });
    this.greet(seat);
    this.events.did(seat, isChest ? 'chest' : 'haul');
  }

  private saved(record: GrabRecord): QuestRecord {
    return { ...newQuest(GRAB_RECORD), count: record.hauls, found: writeGrabRecord(record) };
  }

  /** All corners lie right, and the map says where to go. */
  private lay(seat: Seat): GrabProblem | undefined {
    const { table, corners } = this.rules;
    const before = this.recordOf(seat);
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.room.stands(seat, table, table.reach + REACH_SLACK)) return 'away';
    if (before.map || before.corners.length < corners) return 'corners';
    const mark = drawMark(this.rules, seat.visited, this.events.seed());
    if (!mark) return 'nothing';
    const after = { ...before, corners: [], map: mark.id };
    this.records.set(seat.id, after);
    this.events.keep(seat, this.saved(after));
    this.greet(seat);
    this.events.did(seat, 'map');
    return undefined;
  }

  private dig(seat: Seat): GrabProblem | undefined {
    const mark = this.markOf(this.recordOf(seat));
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.isFree(seat) || seat.aboard || this.runs.has(seat.id)) return 'busy';
    if (!mark?.island) return 'nothing';
    if (!this.room.stands(seat, mark, this.rules.dig + REACH_SLACK)) return 'away';
    this.finish(seat, ['chest'], true);
    return undefined;
  }

  /** For looking at it in development: corners in hand, or a map. */
  putIn(seat: Seat, { corners = [], map }: { corners?: number[]; map?: string }): void {
    const { map: _, ...record } = this.recordOf(seat);
    this.records.set(seat.id, { ...record, corners, chests: 0, ...(map !== undefined && { map }) });
    this.events.keep(seat, this.saved(this.recordOf(seat)));
    this.greet(seat);
  }

  private tell(seat: Seat, message: GrabMessage): void {
    this.room.send(seat, ROOM.grab, message);
  }
}
