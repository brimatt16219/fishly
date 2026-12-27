import type { AreaId, CandleLampId, CandleRules } from '@fishly/content';
import {
  boatGateAt,
  CANDLE_LAMPS_RECORD,
  type CandleMessage,
  type CandleProblem,
  type CandleRequest,
  comesOut,
  hasLamp,
  lampsFound,
  lampWater,
  nearestOf,
  newQuest,
  type OwnLamps,
  type Pose,
  type QuestRecord,
  ROOM,
  readCandleRequest,
  readLamps,
  tooLarge,
  Wicks,
  warmCell,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;
/** Somebody at a gate they cannot take is told so at most this often, in seconds. */
const TELLS = 6;
/** For so long, in seconds, a page may still say where its boat was before it went through. */
const LATE = 3;
/** Farther than this from where a boat is, in metres, such a report is an old one. */
const OLD = 12;

export interface CandleHost {
  /** Seconds on a clock that only goes forward. */
  now(): number;
  hour(): number;
  /** The room that a spot is in, by its id. */
  roomAt(x: number, z: number): string | undefined;
  /** Everybody aboard a player's boat, that player too. */
  aboardOf(ownerId: string): Seat[];
  /** The boat lies somewhere else, with everybody aboard. */
  moved(seat: Seat): void;
  /** The lamp that hangs from a player's boat, for everybody to see. */
  showLamp(ownerId: string, lamp: CandleLampId): void;
}

/**
 * Candlemouth in one room: which boat goes from hall to hall, whose lamp calls which fish,
 * the stubs that are lit for everybody, and the seals in the wall, which are forgotten when
 * the room closes. The lamps that a player has are kept as a quest without an end.
 */
export class Candle {
  private readonly room: Around;
  private readonly host: CandleHost;
  private readonly rules: CandleRules;
  private readonly lamps = new Map<string, OwnLamps>();
  private readonly wicks: Wicks;
  /** What was last shown of the stubs, and whether all of them burned then. */
  private shown = '';
  private allLit = false;
  private seals: { name: string; playerId: string | undefined; seat: string }[] = [];
  /** When each was last told that a gate is not for them, and when their boat last went through one. */
  private readonly told = new Map<string, number>();
  private readonly through = new Map<string, number>();

  constructor(room: Around, rules: CandleRules, host: CandleHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
    this.wicks = new Wicks(rules.wicks);
  }

  // ------------------------------------------------------------ coming and going

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const saved = quests.find(({ quest }) => quest === CANDLE_LAMPS_RECORD);
    this.lamps.set(seat.id, readLamps(this.rules, saved?.count ?? 0, saved?.found ?? []));
    this.greet(seat);
  }

  greet(seat: Seat): void {
    this.tellLamps(seat);
    this.tellWicks(seat);
    this.tellSeals(seat);
  }

  left(seat: Seat): void {
    this.lamps.delete(seat.id);
    this.told.delete(seat.id);
    this.through.delete(seat.id);
  }

  /** Once a second: stubs that have burnt down. */
  tick(): void {
    const now = this.host.now();
    if (this.wicks.lit(now).join() === this.shown) return;
    if (this.allLit && this.wicks.allFor(now) === 0) {
      for (const seat of this.room.seats()) {
        if (this.isIn(seat, this.rules.wicks.room)) this.tell(seat, { type: 'dimmed' });
      }
    }
    this.showWicks();
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readCandleRequest(this.rules, raw);
    const problem = request && this.handle(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, request: CandleRequest): CandleProblem | undefined {
    if (request.type === 'hang') return this.hang(seat, request.lamp);
    if (request.type === 'buy') return this.buy(seat, request.lamp);
    return request.type === 'light' ? this.light(seat) : this.seal(seat);
  }

  private isIn({ placed, inside }: Seat, room: string): boolean {
    return !inside && this.host.roomAt(placed.x, placed.z) === room;
  }

  // ------------------------------------------------------------ boats

  /** Whether a page still speaks of where its boat was before it went through a gate. */
  isOld(ownerId: string, to: Pose): boolean {
    const at = this.room.fleet.of(ownerId)?.at;
    const since = this.host.now() - (this.through.get(ownerId) ?? Number.NEGATIVE_INFINITY);
    return at !== undefined && since < LATE && Math.hypot(at.x - to.x, at.z - to.z) > OLD;
  }

  /** A boat has sailed: with its bow in a gate, it goes through. Says whether it did. */
  sailed(seat: Seat): boolean {
    const afloat = this.room.fleet.of(seat.id);
    const found = afloat && boatGateAt(this.rules, afloat.boat, afloat.at);
    if (!afloat || !found) return false;
    const { boat } = afloat;
    const { gate, from } = found;
    const now = this.host.now();
    const isShut = from === 'a' && this.isShut(seat, gate);
    const why = tooLarge(this.rules, boat) ?? (isShut ? 'shut' : undefined);
    if (why) {
      if (now - (this.told.get(seat.id) ?? Number.NEGATIVE_INFINITY) >= TELLS) {
        this.told.set(seat.id, now);
        this.tell(seat, { type: 'stopped', why, gate: gate.id });
      }
      return false;
    }
    const aboard = this.host.aboardOf(seat.id);
    if (aboard.some((one) => one.host.busy)) return false;
    const to = comesOut(this.rules, boat, from === 'a' ? gate.b : gate.a);
    this.room.fleet.carry(seat.id, to, performance.now());
    this.through.set(seat.id, now);
    this.host.moved(seat);
    for (const one of aboard) this.tell(one, { type: 'through', gate: gate.id });
    return true;
  }

  /** Whether a gate is shut to whoever sails: it opens by a quest of theirs. */
  private isShut(seat: Seat, { opens }: CandleRules['gates'][number]): boolean {
    if (!opens) return false;
    const record = [...seat.quests.taken].find(({ quest }) => quest === opens.quest);
    return !record || !(record.done || record.step >= opens.from);
  }

  // ------------------------------------------------------------ lamps

  /** What hangs from a player's boat. */
  hung(ownerId: string): CandleLampId {
    return this.lamps.get(ownerId)?.hung ?? this.rules.lamps[0]?.id ?? 'tallow';
  }

  /** What a hall's water is by the lamp of the boat that somebody is on. On a ledge it is the first. */
  water<W extends { area: AreaId; habitat: string }>(seat: Seat | undefined, water: W): W {
    return lampWater(this.rules, water, this.hung(seat?.aboard?.ownerId ?? ''));
  }

  private hang(seat: Seat, lamp: CandleLampId): CandleProblem | undefined {
    const had = this.lamps.get(seat.id);
    if (!had || !hasLamp(this.rules, had, lamp)) return 'none';
    if (had.hung === lamp) return undefined;
    // Nobody's line is in a water that changes under it.
    if (this.host.aboardOf(seat.id).some((one) => one.host.busy)) return 'fishing';
    this.keep(seat, { ...had, count: had.count + 1, hung: lamp });
    return undefined;
  }

  private buy(seat: Seat, id: CandleLampId): CandleProblem | undefined {
    const had = this.lamps.get(seat.id);
    const lamp = this.rules.lamps.find((one) => one.id === id);
    const { shelf } = this.rules;
    if (!had || !lamp) return 'none';
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.room.stands(seat, shelf, shelf.reach + SLACK)) return 'away';
    if (hasLamp(this.rules, had, id)) return 'owned';
    if (this.host.aboardOf(seat.id).some((one) => one.host.busy)) return 'fishing';
    if (!seat.bag.spend(lamp.price)) return 'coins';
    // It is hung at once: that is what anybody buys one for.
    this.keep(seat, { count: had.count + 1, hung: id, owned: [...had.owned, id] }, lamp.price);
    this.room.bagChanged(seat);
    this.tell(seat, { type: 'bought', lamp: id });
    return undefined;
  }

  private keep(seat: Seat, now: OwnLamps, price = 0): void {
    this.lamps.set(seat.id, now);
    const record = { ...newQuest(CANDLE_LAMPS_RECORD), count: now.count, found: lampsFound(now) };
    this.room.write(seat, (store, who) => store.setQuest(who, record, { counted: true, price }));
    this.host.showLamp(seat.id, now.hung);
    this.tellLamps(seat);
  }

  /** For looking at it: every lamp is theirs, and one of them hangs. */
  give(seat: Seat, hung: string): void {
    const had = this.lamps.get(seat.id);
    const lamp = this.rules.lamps.find(({ id }) => id === hung);
    if (!had || !lamp) return;
    const owned = this.rules.lamps.filter(({ price }) => price > 0).map(({ id }) => id);
    this.keep(seat, { count: had.count + 1, hung: lamp.id, owned });
  }

  private tellLamps(seat: Seat): void {
    const had = this.lamps.get(seat.id);
    if (!had) return;
    const owned = this.rules.lamps.map(({ id }) => id).filter((id) => hasLamp(this.rules, had, id));
    this.tell(seat, { type: 'lamps', owned, hung: had.hung });
  }

  // ------------------------------------------------------------ stubs, cells and seals

  /** How much sooner fish bite: with every stub lit, or by the cell that is warm. */
  wait(area: AreaId, habitat: string, x: number, z: number): number | undefined {
    const { wicks, cells } = this.rules;
    if (area !== this.rules.area) return undefined;
    if (habitat.split('-')[0] === wicks.habitat) {
      return this.wicks.allFor(this.host.now()) > 0 ? wicks.wait : undefined;
    }
    if (habitat !== cells.habitat) return undefined;
    const warm = warmCell(cells, this.host.hour());
    return nearestOf(cells.spots, cells.reach, x, z) === warm ? cells.wait : undefined;
  }

  private light(seat: Seat): CandleProblem | undefined {
    const { spots, reach, room } = this.rules.wicks;
    if (!this.isIn(seat, room)) return 'away';
    const { x, z } = seat.placed;
    const now = this.host.now();
    const lit = this.wicks.lit(now);
    // The nearest that is out, so that one burning beside it is not in the way.
    const which = nearestOf(spots, reach + SLACK, x, z, (i) => lit[i] === true);
    if (which === undefined) {
      return nearestOf(spots, reach + SLACK, x, z) === undefined ? 'away' : 'lit';
    }
    this.wicks.light(which, now);
    this.showWicks();
    return undefined;
  }

  /** For looking at it: all of them burn. */
  lightAll(): void {
    this.rules.wicks.spots.forEach((_, i) => {
      this.wicks.light(i, this.host.now());
    });
    this.showWicks();
  }

  private showWicks(): void {
    const now = this.host.now();
    this.shown = this.wicks.lit(now).join();
    this.allLit = this.wicks.allFor(now) > 0;
    for (const seat of this.room.seats()) this.tellWicks(seat);
  }

  private tellWicks(seat: Seat): void {
    const now = this.host.now();
    const all = this.wicks.allFor(now);
    this.tell(seat, { type: 'wicks', lit: this.wicks.lit(now), ...(all > 0 && { all }) });
  }

  private seal(seat: Seat): CandleProblem | undefined {
    const { seals } = this.rules;
    if (!this.room.stands(seat, seals, seals.reach + SLACK)) return 'away';
    const name = this.room.player(seat.id)?.name;
    if (!name) return 'none';
    const others = this.seals.filter((one) => one.seat !== seat.id);
    this.seals = [{ name, playerId: seat.playerId, seat: seat.id }, ...others].slice(0, seals.most);
    for (const one of this.room.seats()) this.tellSeals(one, one === seat);
    return undefined;
  }

  private tellSeals(seat: Seat, mine = false): void {
    const names = this.seals
      .filter(({ playerId }) => !playerId || !this.room.hasBlocked(seat, playerId))
      .map(({ name }) => name);
    this.tell(seat, { type: 'seals', names, ...(mine && { mine: true as const }) });
  }

  private tell(seat: Seat, message: CandleMessage): void {
    this.room.send(seat, ROOM.candle, message);
  }
}
