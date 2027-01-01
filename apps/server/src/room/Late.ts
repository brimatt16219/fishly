import type { LateLanding, LateRules, LateSpot } from '@fishly/content';
import {
  type ClockChange,
  type DoorWalk,
  isFleeting,
  isMoonless,
  type LateMessage,
  type LateProblem,
  lateDayAt,
  lateWater,
  mayLay,
  newQuest,
  type QuestRecord,
  ROOM,
  readLateRequest,
  readToll,
  TOLL_RECORD,
  throughDoor,
  tollOf,
  turnsLateDay,
  walkOn,
  writeToll,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from a spot, in metres. */
const REACH_SLACK = 0.6;

export interface LateWorld {
  hour(): number;
  /** Seconds that somebody has kept still. */
  still(seat: Seat): number;
  put(seat: Seat, spot: LateLanding): void;
  /** Milliseconds since 1970. */
  now(): number;
}

/**
 * Hush, the Moon Basin, the Toll Rock and the Toe, as the room keeps them
 * (`packages/shared/src/late.ts`): which day it is, who has paid for which door, who has hung
 * which moon, and when the Toe was tickled. Only the toll is saved: its fish goes in the
 * same write that says which door is down. A moon hangs until the morning, or until its
 * player leaves.
 */
export class Late {
  private readonly room: Around;
  private readonly world: LateWorld;
  /** Counted on by one at each noon of this room. */
  private day: number;
  private readonly doors = new Map<string, { door: string; until: number }>();
  private readonly hung = new Map<string, number>();
  /** Who is walking from one lone door to the next. */
  private readonly walks = new Map<string, DoorWalk>();
  private tickled = Number.NEGATIVE_INFINITY;

  constructor(room: Around, world: LateWorld) {
    this.room = room;
    this.world = world;
    this.day = lateDayAt(world.now(), room.content.world.dayLengthSeconds);
  }

  private get rules(): LateRules {
    return this.room.content.late;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const kept = readToll(quests.find(({ quest }) => quest === TOLL_RECORD)?.found ?? []);
    // Never longer than it lasts, whatever the clock of the server that wrote it said.
    const most = this.world.now() + this.rules.toll.lasts * 1000;
    if (kept) this.doors.set(seat.id, { ...kept, until: Math.min(most, kept.until) });
    this.greet(seat);
  }

  left({ id }: Seat): void {
    this.doors.delete(id);
    this.hung.delete(id);
    this.walks.delete(id);
  }

  /** Tells a page all of it, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    this.tell(seat, { type: 'day', day: this.day });
    const door = this.doorOf(seat.id);
    if (door) this.tell(seat, { type: 'door', ...door });
    const phase = this.hung.get(seat.id);
    if (phase !== undefined) this.tell(seat, { type: 'hung', phase });
    if (this.rests > 0) this.tell(seat, { type: 'stirred', left: this.stirs, rests: this.rests });
  }

  /** The room's clock went on. */
  turned(before: number, after: number): void {
    if (turnsLateDay(this.rules, before, after)) this.setDay(this.day + 1);
  }

  /** Another day: whatever moons were hung are back on their hooks. Development tools set it too. */
  setDay(day: number): void {
    this.day = day;
    this.hung.clear();
    for (const seat of this.room.seats()) this.tell(seat, { type: 'day', day });
  }

  /** The day by its number, which goes on at noon. */
  get today(): number {
    return this.day;
  }

  isMoonless(): boolean {
    return isMoonless(this.rules, this.day, this.world.hour());
  }

  isFleeting(habitat: string): boolean {
    return isFleeting(this.rules, habitat);
  }

  /** What the water at a spot is for a player now; or for nobody in particular, without one. */
  water<W extends Parameters<typeof lateWater>[1]>(
    seat: Seat | undefined,
    water: W,
    spot: { x: number; z: number },
  ): ReturnType<typeof lateWater<W>> {
    const lent = seat && this.hung.get(seat.id);
    const door = seat && this.doorOf(seat.id)?.door;
    return lateWater(this.rules, water, spot, {
      day: this.day,
      hour: this.world.hour(),
      still: seat ? this.world.still(seat) : 0,
      isStirred: this.stirs > 0,
      ...(lent !== undefined && { lent }),
      ...(door !== undefined && { door }),
    });
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readLateRequest(raw);
    if (!request) return;
    const problem =
      request.type === 'toll'
        ? this.pay(seat, request.door, request.fish)
        : request.type === 'hang'
          ? this.hang(seat, request.phase)
          : request.type === 'through'
            ? this.through(seat, request.door)
            : this.tickle(seat);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private keeps(seat: Seat, spot: LateSpot): LateProblem | undefined {
    if (this.room.isTrading(seat)) return 'trading';
    if (seat.host.busy || this.room.isHeld(seat)) return 'busy';
    return this.room.stands(seat, spot, spot.reach + REACH_SLACK) ? undefined : 'away';
  }

  /** Takes the one fish that a door asks for today, and lets that door down. */
  private pay(seat: Seat, door: string, item: string): LateProblem | undefined {
    const { toll } = this.rules;
    const kept = this.keeps(seat, toll.mouth);
    if (kept) return kept;
    if (this.doorOf(seat.id)) return 'open';
    const fish = seat.bag.fishOf(item);
    const asked = tollOf(this.rules, this.day, door);
    if (!fish || !asked || fish.fishId !== asked || !mayLay(fish)) return 'fish';
    const until = this.world.now() + toll.lasts * 1000;
    this.doors.set(seat.id, { door, until });
    seat.bag.handOver([item]);
    const record = { ...newQuest(TOLL_RECORD), found: writeToll(door, until) };
    this.room.write(seat, (store, who) => store.setQuest(who, record, { given: [item] }));
    this.room.bagChanged(seat);
    this.tell(seat, { type: 'door', door, left: toll.lasts * 1000, paid: true });
    return undefined;
  }

  private hang(seat: Seat, phase: number): LateProblem | undefined {
    const hook = this.rules.moon.hooks.find((one) => one.phase === phase);
    if (!hook) return 'away';
    const kept = this.keeps(seat, hook);
    if (kept) return kept;
    if (!this.isMoonless()) return 'moon';
    this.hung.set(seat.id, phase);
    this.tell(seat, { type: 'hung', phase });
    return undefined;
  }

  /** Through a door that stands alone, and out of another; out of the last of them, into the cupboard. */
  private through(seat: Seat, from: string): LateProblem | undefined {
    const { doors } = this.rules;
    const door = doors.all.find(({ id }) => id === from);
    const to = door && throughDoor(this.rules, this.day, door.id);
    if (!to) return 'away';
    const kept = this.keeps(seat, door);
    if (kept) return kept;
    const walk = walkOn(this.rules, this.walks.get(seat.id), this.day, this.world.now());
    const isAll = walk.count >= doors.all.length;
    if (isAll) this.walks.delete(seat.id);
    else this.walks.set(seat.id, walk);
    this.world.put(seat, isAll ? doors.last : to.lands);
    this.tell(seat, { type: 'through', count: walk.count, ...(!isAll && { to: to.id }) });
    return undefined;
  }

  private tickle(seat: Seat): LateProblem | undefined {
    const { toe } = this.rules;
    const kept = this.keeps(seat, toe.sole);
    if (kept) return kept;
    if (this.rests > 0) return 'rests';
    this.stir(seat);
    this.world.put(seat, toe.lands);
    return undefined;
  }

  /** The Toe twitches, rested or not, and everybody is told. */
  stir(by?: Seat): void {
    this.tickled = this.world.now();
    for (const seat of this.room.seats()) {
      this.tell(seat, {
        type: 'stirred',
        left: this.stirs,
        rests: this.rests,
        fresh: true,
        ...(seat === by && { mine: true }),
      });
    }
  }

  /** Development tools: another day, a door let down for nothing, or a tickle. */
  choose(seat: Seat | undefined, { day, door, stir }: NonNullable<ClockChange['late']>): void {
    if (Number.isInteger(day)) this.setDay(Number(day));
    if (stir === true) this.stir();
    if (!seat || !this.rules.toll.doors.some(({ id }) => id === door) || !door) return;
    this.doors.set(seat.id, { door, until: this.world.now() + this.rules.toll.lasts * 1000 });
    this.greet(seat);
  }

  private get stirs(): number {
    return Math.max(0, this.tickled + this.rules.toe.lasts * 1000 - this.world.now());
  }

  private get rests(): number {
    return Math.max(0, this.tickled + this.rules.toe.rests * 1000 - this.world.now());
  }

  /** The door that is down for a player, and the milliseconds it has left. */
  private doorOf(id: string): { door: string; left: number } | undefined {
    const kept = this.doors.get(id);
    const left = kept ? kept.until - this.world.now() : 0;
    return kept && left > 0 ? { door: kept.door, left } : undefined;
  }

  private tell(seat: Seat, message: LateMessage): void {
    this.room.send(seat, ROOM.late, message);
  }
}
