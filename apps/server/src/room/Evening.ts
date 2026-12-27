import { type ActId, type AreaId, EVENING, type EveningRules } from '@fishly/content';
import { bandPlays, eveningWater, type MidwayMessage, partAt, ROOM } from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

export interface EveningHost {
  hour(): number;
  /** Seconds by the room's clock. */
  now(): number;
  /** From 0 up to 1. */
  roll(): number;
  /** Somebody began a part that they had not played yet this evening, or played as all eight sounded. */
  did(seat: Seat, act: Extract<ActId, 'part' | 'all-parts'>): void;
}

/**
 * Who plays at Everybody's Evening in one room: a player on each stone that one stands on,
 * and while the band is up the townsfolk on others. Nothing of this is saved.
 */
export class Evening {
  private readonly room: Around;
  private readonly host: EveningHost;
  private readonly rules: EveningRules;
  /** The stones that players stand on, and those that townsfolk have taken. */
  private mine = new Set<number>();
  private folk = new Set<number>();
  private joinsAt = 0;
  private playedAt = 0;
  /** What was last told, so that nothing is said twice. */
  private last = '';
  private wasAll = false;
  /** The parts that each player has played since they came. */
  private readonly played = new Map<string, Set<number>>();
  private readonly told = new Set<string>();

  constructor(room: Around, host: EveningHost, rules: EveningRules = EVENING) {
    this.room = room;
    this.host = host;
    this.rules = rules;
  }

  /** How many parts play. */
  get parts(): number {
    return this.mine.size + this.folk.size;
  }

  private near(): Seat[] {
    const { x, z, radius } = this.rules;
    return [...this.room.seats()].filter(
      ({ inside, placed }) => !inside && Math.hypot(placed.x - x, placed.z - z) <= radius,
    );
  }

  private standing(): Extract<MidwayMessage, { type: 'evening' }> {
    return {
      type: 'evening',
      now: this.host.now(),
      mine: [...this.mine].sort((a, b) => a - b),
      folk: [...this.folk].sort((a, b) => a - b),
    };
  }

  /** Four times a second: a part begins as soon as one is on its stone. */
  tick(): void {
    const near = this.near();
    if (near.length === 0 && this.parts === 0) {
      this.told.clear();
      return;
    }
    const now = this.host.now();
    const on = near.flatMap((seat) => {
      const stone = seat.aboard ? undefined : partAt(this.rules, seat.placed);
      return stone === undefined ? [] : [{ seat, stone }];
    });
    this.mine = new Set(on.map(({ stone }) => stone));
    for (const stone of this.mine) this.folk.delete(stone);
    this.join(now);
    for (const { seat, stone } of on) this.begins(seat, stone);
    const isAll = this.parts === this.rules.stones.length;
    if (isAll && !this.wasAll) for (const { seat } of on) this.host.did(seat, 'all-parts');
    this.wasAll = isAll;
    const message = this.standing();
    const state = `${message.mine}/${message.folk}`;
    const isNew = state !== this.last;
    this.last = state;
    for (const seat of near) {
      if (!isNew && this.told.has(seat.id)) continue;
      this.told.add(seat.id);
      this.room.send(seat, ROOM.midway, message);
    }
    for (const id of this.told) if (!near.some((seat) => seat.id === id)) this.told.delete(id);
  }

  /** Townsfolk get up one after another while somebody plays, and sit down when nobody does. */
  private join(now: number): void {
    const { stones, joins, leaves } = this.rules;
    if (!bandPlays(this.rules, this.host.hour())) {
      this.folk.clear();
      this.joinsAt = 0;
      return;
    }
    if (this.mine.size === 0) {
      this.joinsAt = 0;
      if (now - this.playedAt > leaves) this.folk.clear();
      return;
    }
    this.playedAt = now;
    if (this.joinsAt === 0) this.joinsAt = now + joins;
    if (now < this.joinsAt) return;
    this.joinsAt = now + joins;
    const free = stones.flatMap((_, i) => (this.mine.has(i) || this.folk.has(i) ? [] : [i]));
    const next = free[Math.floor(this.host.roll() * free.length)];
    if (next !== undefined) this.folk.add(next);
  }

  private begins(seat: Seat, stone: number): void {
    const played = this.played.get(seat.id) ?? new Set();
    this.played.set(seat.id, played);
    if (played.has(stone)) return;
    played.add(stone);
    this.host.did(seat, 'part');
    // Whoever has played them all may begin again.
    if (played.size === this.rules.stones.length) {
      played.clear();
      played.add(stone);
    }
  }

  water<W extends { area: AreaId; habitat: string }>(water: W): W {
    return eveningWater(this.rules, water, this.parts);
  }

  greet({ id }: Seat): void {
    this.told.delete(id);
  }

  left({ id }: Seat): void {
    this.told.delete(id);
    this.played.delete(id);
  }
}
