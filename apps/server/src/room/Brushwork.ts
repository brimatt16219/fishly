import { type ActId, type AreaId, BRUSHWORK, type BrushRules } from '@fishly/content';
import {
  type BrushState,
  beastSwims,
  brushAtRest,
  brushWater,
  layNext,
  type MidwayMessage,
  type MidwayProblem,
  ROOM,
  slotAt,
  squareAt,
  stroke,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;
type Told = Extract<MidwayMessage, { type: 'cove' }>;

export interface BrushHost {
  hour(): number;
  /** Seconds by the room's clock. */
  now(): number;
  /** From 0 up to 1. */
  roll(): number;
  /** Somebody helped to free a bone, or was there as an animal came up. */
  did(seat: Seat, act: Extract<ActId, 'bone' | 'beast'>): void;
}

/**
 * Brushwork Cove in one room: the squares, the bones that are found, what lies on the table
 * and what swims at night. Nothing of this is saved: every morning it begins again.
 */
export class Brushwork {
  private readonly room: Around;
  private readonly host: BrushHost;
  private readonly rules: BrushRules;
  private state: BrushState;
  /** What swims now, and when the next one comes up. */
  private beast: readonly number[] | undefined;
  private upAt: number | undefined;
  /** When it last went under to be laid anew, and when it last came up. */
  private downAt = 0;
  private cameUp = 0;
  /** When each player last cast into the water of the animal. */
  private readonly casts = new Map<string, number>();
  private wasNight = false;
  /** Who has brushed in each square since it last gave a bone. */
  private readonly hands: Set<string>[];
  private readonly brushed = new Map<string, number>();
  private readonly told = new Set<string>();

  constructor(room: Around, host: BrushHost, rules: BrushRules = BRUSHWORK) {
    this.room = room;
    this.host = host;
    this.rules = rules;
    this.state = brushAtRest(rules);
    this.hands = rules.squares.map(() => new Set());
  }

  private near(): Seat[] {
    const { x, z, radius } = this.rules;
    return [...this.room.seats()].filter(
      ({ inside, placed }) => !inside && Math.hypot(placed.x - x, placed.z - z) <= radius,
    );
  }

  private standing(): Told {
    const now = this.host.now();
    const { found, laid, squares } = this.state;
    return {
      type: 'cove',
      now,
      found: found.map((kinds) => kinds.filter(Boolean).length),
      laid: [...laid],
      squares: squares.map(({ strokes, until }) => (until > now ? -1 : strokes)),
      ...(this.beast && { beast: [...this.beast] }),
    };
  }

  private tellAll(): void {
    const message = this.standing();
    for (const seat of this.near()) {
      this.told.add(seat.id);
      this.room.send(seat, ROOM.midway, message);
    }
  }

  /** Once or more a second: night falls and ends, squares fill, and whoever comes is told. */
  tick(): void {
    const now = this.host.now();
    const isNight = beastSwims(this.rules, this.host.hour());
    let isNew = false;
    if (isNight && !this.wasNight) this.upAt = now;
    if (!isNight && this.wasNight) {
      this.beast = undefined;
      this.upAt = undefined;
      const { squares } = this.state;
      this.state = { ...brushAtRest(this.rules), squares };
      isNew = true;
    }
    this.wasNight = isNight;
    if (this.upAt !== undefined && now >= this.upAt) {
      this.upAt = undefined;
      this.beast = [...this.state.laid];
      this.cameUp = now;
      isNew = true;
      for (const seat of this.near()) this.host.did(seat, 'beast');
    }
    for (const one of this.state.squares) {
      if (one.until === 0 || one.until > now) continue;
      one.until = 0;
      isNew = true;
    }
    if (isNew) this.tellAll();
    const near = this.near();
    const message = near.some(({ id }) => !this.told.has(id)) ? this.standing() : undefined;
    for (const seat of near) {
      if (this.told.has(seat.id) || !message) continue;
      this.told.add(seat.id);
      this.room.send(seat, ROOM.midway, message);
    }
    for (const id of this.told) if (!near.some((seat) => seat.id === id)) this.told.delete(id);
  }

  brush(seat: Seat): MidwayProblem | undefined {
    const { rules, state } = this;
    const square = squareAt(rules, seat.placed, SLACK);
    if (seat.inside || square === undefined) return 'away';
    const now = this.host.now();
    // Somebody who is only too quick is not told off for it.
    if (now < (this.brushed.get(seat.id) ?? 0)) return undefined;
    const done = stroke(rules, state, square, now, this.host.roll());
    if (!done) return 'settles';
    // A little less than the page waits, for what a line may take.
    this.brushed.set(seat.id, now + rules.pause * 0.7);
    const hands = this.hands[square];
    hands?.add(seat.id);
    if (done.isFree) {
      const { bone } = done;
      for (const one of this.near()) {
        if (!hands?.has(one.id)) continue;
        this.room.send(one, ROOM.midway, { type: 'cove-bone', square, ...(bone && { bone }) });
        this.host.did(one, 'bone');
      }
      hands?.clear();
    }
    this.tellAll();
    return undefined;
  }

  private isFishedBeside(seat: Seat): boolean {
    const since = this.host.now() - this.rules.swims.stays;
    return this.near().some((one) => one !== seat && (this.casts.get(one.id) ?? 0) > since);
  }

  lay(seat: Seat): MidwayProblem | undefined {
    const { rules, state } = this;
    const slot = slotAt(rules, seat.placed, SLACK);
    if (seat.inside || slot === undefined) return 'away';
    const now = this.host.now();
    const { dives, most, stays } = rules.swims;
    // Nobody can keep it from somebody who is fishing by it, laying it anew again and again.
    if (this.beast && now < this.cameUp + stays && this.isFishedBeside(seat)) return 'fished';
    if (!layNext(rules, state, slot)) return 'lone';
    // By night it dives, and comes up as it lies now.
    if (this.wasNight) {
      if (this.beast) this.downAt = now;
      this.beast = undefined;
      this.upAt = Math.min(now + dives, this.downAt + most);
    }
    this.tellAll();
    return undefined;
  }

  /** `caster`: whose line comes down there, if it is one. */
  water<W extends { area: AreaId; habitat: string }>(water: W, caster?: Seat): W {
    const found = brushWater(this.rules, water, this.beast);
    if (caster && found !== water) this.casts.set(caster.id, this.host.now());
    return found;
  }

  greet({ id }: Seat): void {
    this.told.delete(id);
  }

  left({ id }: Seat): void {
    this.told.delete(id);
    this.brushed.delete(id);
    this.casts.delete(id);
    for (const hands of this.hands) hands.delete(id);
  }

  /** For testing: every bone is found. */
  force(): void {
    this.state.found = this.state.found.map((kinds) => kinds.map(() => true));
    this.tellAll();
  }
}
