import { type ActId, type AreaId, FORTS, type FortRules } from '@fishly/content';
import {
  cannonAt,
  type FortState,
  fortCools,
  fortHits,
  fortMark,
  fortRing,
  fortStruck,
  fortsAtRest,
  fortWater,
  isTea,
  type MidwayMessage,
  type MidwayProblem,
  ROOM,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;
type Told = Extract<MidwayMessage, { type: 'forts' }>;

export interface FortHost {
  /** Seconds by the room's clock. */
  now(): number;
  /** From 0 up to 1. */
  roll(): number;
  after(seconds: number, then: () => void): void;
  /** Somebody hit a ring, or was there as the kettle boiled. */
  did(seat: Seat, act: Extract<ActId, 'ring-hit' | 'tea'>): void;
}

/**
 * Fort Pretend in one room: who fires, what is hit, how warm the kettle is, and the children,
 * who shoot too. Nothing of this is saved.
 */
export class Forts {
  private readonly room: Around;
  private readonly host: FortHost;
  private readonly rules: FortRules;
  private readonly state: FortState;
  private wasTea = false;
  /** When each player may fire again, and when the child of each fort does. */
  private readonly loaded = new Map<string, number>();
  private readonly children: number[];
  /** Who has been told how it stands since they came. */
  private readonly told = new Set<string>();

  constructor(room: Around, host: FortHost, rules: FortRules = FORTS) {
    this.room = room;
    this.host = host;
    this.rules = rules;
    this.state = fortsAtRest(rules);
    this.children = rules.cannons.map(() => 0);
  }

  private near(): Seat[] {
    const { x, z, radius } = this.rules;
    return [...this.room.seats()].filter(
      ({ inside, placed }) => !inside && Math.hypot(placed.x - x, placed.z - z) <= radius,
    );
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }

  private standing(extra: Partial<Told> = {}): Told {
    const now = this.host.now();
    const { heat, dazed, tea } = this.state;
    return {
      type: 'forts',
      now,
      heat,
      dazed: dazed.map(({ x, z, until }) => (until > now ? { x, z, left: until - now } : null)),
      ...(tea > now && { tea: tea - now }),
      ...extra,
    };
  }

  /** Once a second. */
  tick(): void {
    const now = this.host.now();
    const near = this.near();
    for (const seat of near) {
      if (this.told.has(seat.id)) continue;
      this.told.add(seat.id);
      this.tell(seat, this.standing());
    }
    for (const id of this.told) if (!near.some((seat) => seat.id === id)) this.told.delete(id);
    const tea = isTea(this.state, now);
    const isOver = this.wasTea && !tea;
    this.wasTea = tea;
    if (isOver || fortCools(this.rules, this.state, now)) {
      for (const seat of near) this.tell(seat, this.standing(isOver ? { over: true } : {}));
    }
    if (near.length === 0) this.children.fill(0);
    else if (!tea) this.play(now);
  }

  /** The children take their turns, and hit something now and then. */
  private play(now: number): void {
    const { children, cannons, rings, flight, hit } = this.rules;
    const [least, most] = children.every;
    cannons.forEach((_, side) => {
      const due = this.children[side] ?? 0;
      const next = now + least + (most - least) * this.host.roll();
      if (due === 0) this.children[side] = next - least * 0.6;
      if (due === 0 || now < due) return;
      this.children[side] = next;
      const ring = Math.min(rings.length - 1, Math.floor(this.host.roll() * rings.length));
      const at = fortRing(this.rules, ring, now + flight);
      const isHit = this.host.roll() < children.hits;
      const way = this.host.roll() * Math.PI * 2;
      const off = isHit ? 0 : hit + 0.7 + this.host.roll();
      this.shoot(side, { x: at.x + Math.sin(way) * off, z: at.z + Math.cos(way) * off }, now);
    });
  }

  /** A player fires the cannon that they stand by, at the mark as it was at `at` by their page. */
  fire(seat: Seat, at: number): MidwayProblem | undefined {
    const { rules, state } = this;
    const now = this.host.now();
    const side = seat.aboard ? undefined : cannonAt(rules, seat.placed, rules.reach + SLACK);
    if (side === undefined) return 'away';
    if (isTea(state, now)) return 'tea';
    // A page that presses twice is only early.
    if (now < (this.loaded.get(seat.id) ?? 0)) return undefined;
    this.loaded.set(seat.id, now + rules.reload - 0.3);
    const aimed = Math.abs(at - now) <= rules.lag ? at : now;
    this.shoot(side, fortMark(rules, side, aimed), now, seat);
    return undefined;
  }

  private shoot(side: number, to: { x: number; z: number }, now: number, seat?: Seat): void {
    for (const one of this.near()) {
      this.tell(one, { type: 'shot', side, ...to });
    }
    this.host.after(this.rules.flight, () => this.lands(side, to, now + this.rules.flight, seat));
  }

  private lands(side: number, to: { x: number; z: number }, now: number, seat?: Seat): void {
    const ring = fortHits(this.rules, this.state, to, now);
    if (ring === undefined) {
      if (seat) this.tell(seat, { type: 'shot-missed' });
      return;
    }
    const hit = fortStruck(this.rules, this.state, side, ring, now);
    const near = this.near();
    for (const one of near) {
      this.tell(one, this.standing({ hit: { ...hit, ...(one === seat && { mine: true }) } }));
    }
    if (seat) this.host.did(seat, 'ring-hit');
    if (!hit.boils) return;
    this.wasTea = true;
    for (const one of near) this.host.did(one, 'tea');
  }

  water<W extends { area: AreaId; habitat: string }>(water: W, spot: { x: number; z: number }): W {
    return fortWater(this.rules, this.state, water, spot, this.host.now());
  }

  greet({ id }: Seat): void {
    this.told.delete(id);
  }

  left({ id }: Seat): void {
    this.told.delete(id);
    this.loaded.delete(id);
  }

  /** For looking at it: the kettle is so many hits warm. */
  force(heat: number): void {
    this.state.heat = Math.max(0, Math.min(this.rules.heat.full - 1, Math.floor(heat)));
    this.state.hitAt = this.host.now();
    this.told.clear();
  }
}
