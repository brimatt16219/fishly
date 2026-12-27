import { driftShare, type MidwayProblem, ROOM } from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import type { LanternDrift } from './LanternDrift.ts';

/** How much farther than its page thinks a player may be from the rack, in metres. */
const REACH_SLACK = 0.6;
/** Whoever is this near is told of the lights, in metres. */
const NEAR = 140;

export interface DriftWorld {
  raft(): LanternDrift;
  hour(): number;
  /** The number of the day, which goes on at noon, so that one night has one number. */
  day(): number;
  /** Milliseconds, on any clock. */
  now(): number;
  /** Whether a player's own boat is tied up to the raft. */
  hasBoat(seat: Seat): boolean;
  /** Sits a player down at the helm of their boat, and stands one on a dock that they know. */
  toBoat(seat: Seat): void;
  toShore(seat: Seat, why: string): void;
  /** Lets every boat go that is tied up to it: each stays where it lies. */
  letGo(): void;
  /** It came or went: the pages hear of it at once. */
  changed(): void;
  /** They set a light down. */
  did(seat: Seat): void;
}

/**
 * The nights of the Lantern Drift, as the room keeps them: when the raft comes, who sets a light
 * down, which are dim, and where everybody goes at dawn. Nothing of it is saved.
 *
 * **At dawn nobody is left on it.** Whoever has a fish on the line may land it first, for a
 * minute at most. Then all who have a boat tied up sit in it, and the others stand on a dock.
 * It holds for somebody whose connection has dropped as well, as their seat is still kept.
 */
export class Drift {
  private readonly room: Around;
  private readonly world: DriftWorld;
  /** Since when it is day and somebody still has a fish on. */
  private waitsSince: number | undefined;
  /** What was last told of the lights, and to whom. */
  private told = '';
  private readonly heard = new Set<string>();

  constructor(room: Around, world: DriftWorld) {
    this.room = room;
    this.world = world;
  }

  /** Several times a second, before anything is carried. */
  tick(): void {
    const raft = this.world.raft();
    const isNight = driftShare(raft.rules, this.world.hour()) !== undefined;
    raft.setTime(this.world.day(), this.world.hour());
    if (isNight) {
      this.waitsSince = undefined;
      if (raft.isOut) return;
      raft.begin();
      raft.isOut = true;
      this.world.changed();
      return;
    }
    if (raft.isOut && !this.waits()) this.goes();
  }

  /** Once a second: whoever is near hears of the lights when they change, or on coming near. */
  tell(): void {
    const raft = this.world.raft();
    const lights = raft.lights;
    // The seconds of one that is dim run down by themselves on the page.
    const now = JSON.stringify([lights.set, lights.dim.map(([light]) => light)]);
    if (now !== this.told) this.heard.clear();
    this.told = now;
    for (const seat of this.room.seats()) {
      const { x, z } = seat.placed;
      const isNear = raft.isOut && Math.hypot(raft.at.x - x, raft.at.z - z) < NEAR;
      if (!isNear) this.heard.delete(seat.id);
      else if (!this.heard.has(seat.id)) this.show(seat);
    }
  }

  /** After a dropped connection its page knows nothing any more. */
  greet(seat: Seat): void {
    this.heard.delete(seat.id);
  }

  left(seat: Seat): void {
    this.heard.delete(seat.id);
  }

  /** Takes a light off the rack and sets it down, once a night. */
  setLight(seat: Seat): MidwayProblem | undefined {
    const raft = this.world.raft();
    const { rack } = raft.rules;
    if (this.room.isTrading(seat)) return 'trading';
    if (seat.host.busy) return 'busy';
    const on = seat.aboard?.ownerId === raft.id ? seat.aboard.on : undefined;
    if (!on || Math.hypot(on.x - rack.x, on.z - rack.z) > rack.reach + REACH_SLACK) return 'away';
    // By their player and not their visit, or one would only have to come back for another.
    const who = seat.playerId ?? seat.id;
    if (raft.hasSet(who)) return 'lit';
    raft.set(who);
    this.world.did(seat);
    this.tell();
    return undefined;
  }

  /** A fish came up at a spot in the sea. */
  landed(x: number, z: number): void {
    const raft = this.world.raft();
    const light = raft.lightAt(x, z);
    if (light === undefined) return;
    raft.dim(light);
    this.tell();
  }

  private waits(): boolean {
    const { now } = this.world;
    const isFighting = this.aboard().some(({ host }) => host.busy);
    if (!isFighting) return false;
    this.waitsSince ??= now();
    return now() - this.waitsSince < this.world.raft().rules.waits * 1000;
  }

  private goes(): void {
    const raft = this.world.raft();
    const { words } = raft.rules;
    for (const seat of this.aboard()) {
      seat.host.pullIn(words.line);
      const into = this.world.hasBoat(seat) ? 'boat' : 'shore';
      if (into === 'boat') this.world.toBoat(seat);
      else this.world.toShore(seat, words.line);
      this.room.send(seat, ROOM.midway, { type: 'drift-dawn', into });
    }
    this.world.letGo();
    raft.isOut = false;
    raft.begin();
    this.waitsSince = undefined;
    this.heard.clear();
    this.world.changed();
  }

  private aboard(): Seat[] {
    return [...this.room.seats()].filter(({ aboard }) => aboard?.ownerId === this.world.raft().id);
  }

  private show(seat: Seat): void {
    const raft = this.world.raft();
    this.heard.add(seat.id);
    const mine = raft.hasSet(seat.playerId ?? seat.id);
    this.room.send(seat, ROOM.midway, { type: 'drift', ...raft.lights, mine });
  }
}
