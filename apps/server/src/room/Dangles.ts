import type { DangleBridge, DangleId, DanglesRules } from '@fishly/content';
import {
  bridgeAt,
  bridgesHeld,
  DangleLines,
  type DanglesMessage,
  holds,
  hungAt,
  isleAt,
  mixedWater,
  pondAt,
  postAt,
  ROOM,
  readDanglesRequest,
} from '@fishly/shared';
import type { Water } from '../fishing/FishingHost.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { LooseLine, type LooseWorld } from './LooseLine.ts';

/** How much farther than its page thinks a player may be from a post, in metres. */
const REACH_SLACK = 0.8;
/** Seconds that a page may be behind the room, or ahead of it, with what it thinks of a bridge. */
const LATE = 0.6;
const EARLY = 0.3;
/** Two who come up together do not stand in one another, in metres. */
const APART = 1;
/** How far on the ground somebody is set who was on a bridge that folds, in metres from its middle. */
const OFF = 5.4;
/** Milliseconds between two ticks. */
export const DANGLES_TICK_MS = 250;

export interface DanglesWorld extends LooseWorld {
  /** A draw from 0 to 1. */
  draw(): number;
  /** The inside somebody is in, by its id. */
  roomOf(seat: Seat): string | undefined;
  putAshore(seat: Seat, spot: { x: number; z: number }, why: string, facing?: number): void;
}

/**
 * The Dangles in one room (`packages/shared/src/dangles.ts`): the ride up in the bobber, the
 * isles that rise, their bridges and their ponds, for everybody the same. Isles only go up
 * and down, so where somebody stands never changes by it, and nobody can be left in the air:
 * one who is on a bridge as it folds is set on the ground at its end.
 */
export class Dangles {
  private readonly room: Around;
  private readonly rules: DanglesRules;
  private readonly world: DanglesWorld;
  private readonly lines: DangleLines;
  private readonly loose: LooseLine;
  /** The isle whose pond a player's line lies in, or has a fish on it from. */
  private readonly thrownIn = new Map<string, DangleId>();
  /** When the bobber was rung for, while it is on its way. */
  private rungAt: number | undefined;
  private told = 0;

  constructor(room: Around, rules: DanglesRules, world: DanglesWorld) {
    this.room = room;
    this.rules = rules;
    this.world = world;
    this.lines = new DangleLines(rules);
    this.loose = new LooseLine(room, rules, world);
  }

  // ------------------------------------------------------------ the ride

  /** Somebody pulled the rope in the bobber. */
  ring(seat: Seat): void {
    const now = this.world.now();
    if (this.rungAt === undefined) {
      this.rungAt = now;
      this.sayAll({ type: 'ride', now, at: now });
    } else this.tellRide(seat);
  }

  /** Whether the bobber's door is under water, for whoever would go through it. */
  bars(door: string): boolean {
    if (door !== 'dangles-door' || this.rungAt === undefined) return false;
    return this.world.now() >= this.rungAt + this.rules.ride.under - 0.5;
  }

  private isInside(seat: Seat): boolean {
    return this.world.roomOf(seat) === this.rules.bobber;
  }

  private tellRide(seat: Seat): void {
    if (this.rungAt === undefined) return;
    this.say(seat, { type: 'ride', now: this.world.now(), at: this.rungAt });
  }

  private rise(now: number): void {
    const { ride } = this.rules;
    if (this.rungAt === undefined || now < this.rungAt + ride.seconds) return;
    this.rungAt = undefined;
    for (const seat of [...this.room.seats()]) {
      if (!this.isInside(seat)) continue;
      const crowd = ({ x, z }: { x: number; z: number }): number =>
        [...this.room.seats()].filter(
          (one) => one !== seat && Math.hypot(one.placed.x - x, one.placed.z - z) < APART,
        ).length;
      const spot = [...ride.lands].sort((a, b) => crowd(a) - crowd(b))[0];
      if (!spot) continue;
      const { x, z } = this.rules.at;
      const facing = Math.atan2(x - spot.x, z - spot.z);
      this.world.putAshore(seat, spot, 'You were caught.', facing);
      this.say(seat, { type: 'caught' });
    }
  }

  // ------------------------------------------------------------ the isles

  receive(seat: Seat, raw: unknown): void {
    const request = readDanglesRequest(raw);
    if (!request || this.world.roomOf(seat) !== this.rules.room) return;
    if (request.type === 'tug') this.tug(seat, request.at);
    else if (request.type === 'bait') this.loose.hang(seat);
    else this.loose.pull(seat);
  }

  private tug(seat: Seat, at: number): void {
    if (seat.host.busy || this.room.isHeld(seat)) return;
    const isle = postAt(this.rules, seat.placed.x, seat.placed.z, REACH_SLACK);
    if (!isle) return;
    const good = this.lines.tug(isle.id, seat.id, at, this.world.now());
    if (good === undefined) return;
    this.sayAll({ type: 'tugged', isle: isle.id, id: seat.id, good });
    this.show();
  }

  /** The bridges that hold, with what a page may be early or late. */
  get level(): string[] {
    const { rules, lines } = this;
    const now = this.world.now();
    return [
      ...new Set(
        [now - LATE, now, now + EARLY].flatMap((at) => bridgesHeld(rules, lines.hangs, at)),
      ),
    ];
  }

  /** The water at a spot: of a pond with a fall in it, that of either, or what lives only there. */
  water<Of extends { habitat?: string }>(
    water: Of,
    x: number,
    z: number,
  ): Of & Pick<Water, 'shut'> {
    const isle = pondAt(this.rules, x, z);
    if (!isle?.post && isle?.id !== 'first') return water;
    const now = this.world.now();
    const { hangs } = this.lines;
    if (!hungAt(this.rules, hangs, isle.id, now).isStill) {
      return { ...water, shut: 'The pond slops about. Wait until the isle hangs still.' };
    }
    const { draw } = this.world;
    const habitat = mixedWater(this.rules, hangs, isle.id, now, draw(), draw());
    return habitat ? { ...water, habitat } : water;
  }

  thrown(id: string, x: number, z: number): void {
    const isle = pondAt(this.rules, x, z);
    if (isle) this.thrownIn.set(id, isle.id);
    else this.thrownIn.delete(id);
  }

  /** The line is in again, with a fish or without. */
  done(id: string): void {
    this.thrownIn.delete(id);
  }

  /** Whose line has to do with an isle: they stand on it, or it lies in its pond. */
  private *fishersOf(isle: DangleId): Generator<Seat> {
    for (const seat of this.room.seats()) {
      if (this.world.roomOf(seat) !== this.rules.room) continue;
      const { x, z } = seat.placed;
      if (this.thrownIn.get(seat.id) === isle || isleAt(this.rules, x, z)?.id === isle) yield seat;
    }
  }

  private bridgeUnder(seat: Seat): DangleBridge | undefined {
    if (this.world.roomOf(seat) !== this.rules.room) return undefined;
    return bridgeAt(this.rules, seat.placed.x, seat.placed.z);
  }

  /** Off a bridge that no longer holds, to the end that is nearer. */
  private clear(now: number): void {
    for (const seat of [...this.room.seats()]) {
      const bridge = this.bridgeUnder(seat);
      if (!bridge || holds(this.rules, this.lines.hangs, bridge, now)) continue;
      const angle = (bridge.turn * Math.PI) / 180;
      const [dx, dz] = [Math.sin(angle), Math.cos(angle)];
      const { x, z } = seat.placed;
      const way = (x - bridge.x) * dx + (z - bridge.z) * dz < 0 ? -OFF : OFF;
      const spot = { x: bridge.x + dx * way, z: bridge.z + dz * way };
      this.world.putAshore(seat, spot, 'The bridge folded.');
    }
  }

  // ------------------------------------------------------------ what the room calls

  tick(): void {
    const now = this.world.now();
    this.rise(now);
    this.loose.tick();
    const { rules, lines } = this;
    const still = rules.isles.filter(({ id }) => hungAt(rules, lines.hangs, id, now - 0.3).isStill);
    lines.tick(now, {
      isFighting: (isle) => [...this.fishersOf(isle)].some(({ host }) => host.busy),
      isCrossed: (isle) =>
        [...this.room.seats()].some((seat) => {
          const bridge = this.bridgeUnder(seat);
          return bridge !== undefined && (bridge.a === isle || bridge.b === isle);
        }),
    });
    // A line that lies in the water comes in as the isle sets out.
    for (const { id } of still) {
      if (hungAt(rules, lines.hangs, id, now).isStill) continue;
      for (const seat of [...this.fishersOf(id)]) {
        if (!seat.host.busy) seat.host.pullIn('The isle is moving.');
      }
    }
    this.clear(now);
    this.show();
  }

  /** Tells everybody how the isles hang, if that changed. */
  private show(): void {
    if (this.told === this.lines.version) return;
    this.told = this.lines.version;
    this.sayAll(this.view);
  }

  private get view(): DanglesMessage {
    const { hangs, tugged } = this.lines;
    return { type: 'view', now: this.world.now(), hangs, tugged };
  }

  greet(seat: Seat): void {
    this.say(seat, this.view);
    this.tellRide(seat);
  }

  left(id: string): void {
    this.thrownIn.delete(id);
    this.loose.left(id);
  }

  /** For looking at things: an isle at a height at once, or where to put the player. */
  force({
    isle,
    height,
    go,
  }: {
    isle?: string;
    height?: number;
    go?: string;
  }): { x: number; z: number } | undefined {
    const { rules } = this;
    const found = rules.isles.find(({ id }) => id === isle);
    if (found && typeof height === 'number') {
      this.lines.force(found.id, height, this.world.now());
      this.show();
    }
    if (go === 'above') return rules.ride.lands[0];
    if (go !== 'bobber') return undefined;
    return { x: rules.float.x, z: rules.float.z + rules.float.radius + 2 };
  }

  private say(seat: Seat, message: DanglesMessage): void {
    this.room.send(seat, ROOM.dangles, message);
  }

  private sayAll(message: DanglesMessage): void {
    for (const seat of this.room.seats()) this.say(seat, message);
  }
}
