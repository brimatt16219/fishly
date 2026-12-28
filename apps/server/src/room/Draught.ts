import { type CalmRules, type ChoirRules, INSIDE_ROOMS } from '@fishly/content';
import {
  DRAUGHT_RECORD,
  dryLamps,
  type HeldWater,
  hasLit,
  insideAt,
  isLitFor,
  newQuest,
  type QuestRecord,
  ROOM,
  readChoirRequest,
  songAt,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

export interface DraughtRoom {
  /** The hour of the sea, the room's clock in seconds, and the real one in milliseconds. */
  hour(): number;
  now(): number;
  clock(): number;
  /** From 0 up to 1. */
  roll(): number;
  held(): HeldWater | undefined;
  /** What a player of their level earns in an hour. */
  wage(seat: Seat): { coins: number; xp: number };
  /** Pays it and saves the record with it. Gives the coins that there was room for. */
  pay(seat: Seat, wage: { coins: number; xp: number }, record: QuestRecord): number;
}

/**
 * The draught in the Streets of the Sunken Choir (`packages/shared/src/draught.ts`). It
 * blows only while somebody is there who has lit a lamp, and it waits for a lamp to be lit
 * again before it takes the next.
 */
export class Draught {
  private readonly room: Around;
  private readonly host: DraughtRoom;
  /** Which lamp is out, and which one the fish have come up to until when. */
  private out: string | undefined;
  private warm: { id: string; until: number } | undefined;
  private last: string | undefined;
  /** When it blows next. */
  private due: number | undefined;
  private readonly kept = new Map<string, { lit: number; day: string }>();

  constructor(room: Around, host: DraughtRoom) {
    this.room = room;
    this.host = host;
  }

  private get rules(): ChoirRules {
    return this.room.content.choir;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const record = quests.find(({ quest }) => quest === DRAUGHT_RECORD);
    this.kept.set(seat.id, { lit: record?.count ?? 0, day: record?.found[0] ?? '' });
    this.greet(seat);
  }

  greet(seat: Seat): void {
    if (this.out || this.warm) this.tell(seat);
  }

  left(id: string): void {
    this.kept.delete(id);
  }

  tick(): void {
    const now = this.host.now();
    if (this.warm && now >= this.warm.until) {
      this.warm = undefined;
      this.tellAll();
    }
    const here = [...this.room.seats()].filter((seat) => this.isHere(seat));
    // Nobody is left who could light it: it is not to keep the others waiting.
    const isKnown = (id: string): boolean => here.some((seat) => this.knows(seat, id));
    if (here.length === 0 || (this.out && isKnown(this.out))) return;
    this.due ??= now + this.rules.quarters.draught.first;
    if (now < this.due) return;
    const lamps = dryLamps(this.rules, songAt(this.rules, this.host.hour()), this.host.held());
    const some = lamps.filter(({ id }) => id !== this.last && isKnown(id));
    const lamp = some[Math.floor(this.host.roll() * some.length)];
    if (!lamp) return;
    this.out = lamp.id;
    this.last = lamp.id;
    if (this.warm?.id === lamp.id) this.warm = undefined;
    this.tellAll();
  }

  /** The share of the usual wait near a lamp that has just been lit again. */
  wait(x: number, z: number): number | undefined {
    const { lamps, draught } = this.rules.quarters;
    const lamp = this.warm && lamps.find(({ id }) => id === this.warm?.id);
    if (!lamp || Math.hypot(lamp.x - x, lamp.z - z) > draught.warm.within) return undefined;
    return draught.warm.wait;
  }

  /** What the fish at a spot of the Streets are like for a player: calm where a lamp of theirs burns. */
  calms(seat: Seat | undefined, x: number, z: number): CalmRules | undefined {
    const { quarters } = this.rules;
    if (!seat || !isLitFor(quarters, seat.quests.taken, { x, z }, this.out)) return undefined;
    return quarters.calms;
  }

  /** Says whether the message was for it. */
  receive(seat: Seat, raw: unknown): boolean {
    if (readChoirRequest(raw)?.type !== 'light') return false;
    this.light(seat);
    return true;
  }

  private light(seat: Seat): void {
    const { lamps, draught } = this.rules.quarters;
    const kept = this.kept.get(seat.id);
    const lamp = lamps.find(({ id }) => id === this.out);
    if (!lamp || !kept || !this.room.stands(seat, lamp, draught.reach)) return;
    if (!this.knows(seat, lamp.id)) return;
    const now = this.host.now();
    this.out = undefined;
    this.due = now + draught.every;
    this.warm = { id: lamp.id, until: now + draught.warm.lasts };
    const day = new Date(this.host.clock()).toISOString().slice(0, 10);
    const minutes = kept.day === day ? draught.pays.again : draught.pays.first;
    const lit = kept.lit + 1;
    this.kept.set(seat.id, { lit, day });
    const wage = this.host.wage(seat);
    const share = (amount: number): number => Math.max(1, Math.round((amount * minutes) / 60));
    const xp = share(wage.xp);
    const record = { ...newQuest(DRAUGHT_RECORD), count: lit, found: [day] };
    const coins = this.host.pay(seat, { coins: share(wage.coins), xp }, record);
    this.tellAll();
    this.room.send(seat, ROOM.choir, { type: 'relit', coins, xp });
  }

  private knows(seat: Seat, id: string): boolean {
    return hasLit(this.rules.quarters, seat.quests.taken, id);
  }

  private isHere(seat: Seat): boolean {
    if (seat.aboard || seat.inside) return false;
    const at = insideAt(INSIDE_ROOMS, seat.placed.x, seat.placed.z);
    return at?.room.id === this.rules.quarters.room;
  }

  private tellAll(): void {
    for (const seat of this.room.seats()) this.tell(seat);
  }

  private tell(seat: Seat): void {
    const { out, warm } = this;
    this.room.send(seat, ROOM.choir, {
      type: 'draught',
      ...(out && { out }),
      ...(warm && { warm: warm.id }),
    });
  }
}
