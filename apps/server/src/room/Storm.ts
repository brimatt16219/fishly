import type { StormDeed, StormRules, Weather } from '@fishly/content';
import {
  isDry,
  isWashed,
  ROOM,
  readStormRequest,
  type StormMessage,
  type StormNow,
  type StormProblem,
  splinterOf,
  stormAt,
  stormWater,
  tolledSet,
  treeOf,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may stand from a thing, in metres. */
const REACH_SLACK = 0.6;
/** How near one hears who rang the bell. */
const HEARD = 60;
/** Hours after the wave or the lightning in which it still counts as just now: a clock that is set far on brings neither. */
const JUST_NOW = 0.12;
/** Two who are washed down together do not stand in one another, in metres. */
const APART = 1;

/** Seconds that a press on the door may take to arrive. */
const LATE = 1.5;

export interface StormWorld {
  /** Whether there is no storm now, whatever the hour: what lives in it is awake. */
  isStill(): boolean;
  hour(): number;
  weather(): Weather;
  hourSeconds(): number;
  /** Whether what they own holds in weather that asks for this gear: better gear does as well. */
  holds(seat: Seat, gear: string): boolean;
  putAshore(seat: Seat, spot: { x: number; z: number }): void;
  /** Lightning has come down on the Kiln Isle, whoever stands there. */
  struck?(): void;
  /** Somebody has done something that quests count. */
  did(seat: Seat, what: StormDeed): void;
}

/**
 * The seventh wave of the Stormcrown Isles in one room (`packages/shared/src/storm.ts`).
 * When it comes follows from the hour, so nobody is told of it. The room decides whom it
 * finds on the Terraces, whether the bell was in time, and who has had which splinter.
 */
export class Storm {
  private readonly room: Around;
  private readonly world: StormWorld;
  private before: StormNow | undefined;
  /** Seventh waves and strikes since the room began. */
  private waves = 0;
  private strikes = 0;
  /**
   * The wave each player last rang in, and the strike whose splinter they took, by who
   * they are and not by their connection.
   */
  private readonly rung = new Map<string, number>();
  private readonly taken = new Map<string, number>();

  constructor(room: Around, world: StormWorld) {
    this.room = room;
    this.world = world;
  }

  private get rules(): StormRules {
    return this.room.content.storm;
  }

  /** The storm as it is, with what has come since it was last looked at counted. */
  private look(): { now: StormNow; wave: boolean; strike: boolean } {
    const { before } = this;
    const now = stormAt(this.rules, this.world.hour(), this.world.weather());
    this.before = now;
    const wave = before !== undefined && before.set !== now.set;
    const strike = before !== undefined && before.strike !== now.strike;
    if (wave) this.waves++;
    if (strike) this.strikes++;
    return { now, wave, strike };
  }

  /** Once a second: the wave, or the lightning, if one has come since the last. */
  tick(): void {
    this.happen(this.look());
  }

  private happen({ now, wave, strike }: ReturnType<Storm['look']>): void {
    // It has gone out on the back of what lives in it.
    if (this.world.isStill()) return;
    if (wave && now.since < JUST_NOW) this.wash();
    if (strike && now.struck < JUST_NOW) this.strike(now);
  }

  /** Whether the door under the breakwater can be pulled open, with a little time for a press to arrive. */
  dry(): boolean {
    if (this.world.isStill()) return false;
    return isDry(this.rules, this.world.hour(), this.world.hourSeconds(), LATE);
  }

  /** What water a spot of the isles is now. */
  water<W extends { area: string; habitat: string }>(water: W, x: number, z: number): W {
    // With no wave there is nothing in the basins but what lives there always.
    if (this.world.isStill()) return water;
    return stormWater(this.rules, water, { x, z }, this.world.hour(), this.world.weather());
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readStormRequest(raw);
    if (!request) return;
    const seen = this.look();
    this.happen(seen);
    const problem = request.type === 'toll' ? this.toll(seat) : this.glass(seat, seen.now);
    if (problem) this.send(seat, { type: 'refused', problem });
  }

  private wash(): void {
    const weather = this.world.weather();
    for (const seat of [...this.room.seats()]) {
      if (!this.isOut(seat) || !isWashed(this.rules, seat.placed, weather)) continue;
      if (this.world.holds(seat, this.rules.gear)) {
        this.world.did(seat, 'wave');
        this.send(seat, { type: 'stood' });
      } else {
        this.world.putAshore(seat, this.stairFor(seat));
        this.send(seat, { type: 'washed' });
      }
    }
  }

  /** The emptiest of the stairs. */
  private stairFor(seat: Seat): { x: number; z: number } {
    const crowd = (spot: { x: number; z: number }): number =>
      [...this.room.seats()].filter(
        (one) => one !== seat && Math.hypot(one.placed.x - spot.x, one.placed.z - spot.z) < APART,
      ).length;
    const [free = seat.placed] = [...this.rules.to].sort((a, b) => crowd(a) - crowd(b));
    return { x: free.x, z: free.z };
  }

  private strike(now: StormNow): void {
    this.world.struck?.();
    const tree = treeOf(this.rules, now);
    if (!tree) return;
    for (const seat of this.room.seats()) {
      if (!this.isOut(seat) || !this.room.stands(seat, tree, this.rules.near)) continue;
      this.world.did(seat, 'struck');
      this.send(seat, { type: 'struck' });
    }
  }

  private toll(seat: Seat): StormProblem | undefined {
    const { bell } = this.rules;
    if (!this.isOut(seat) || !this.room.stands(seat, bell, bell.reach + REACH_SLACK)) return 'away';
    const set = tolledSet(this.rules, this.world.hour(), this.world.hourSeconds());
    const who = seat.quests.owner;
    // Rung just before it comes, it is the next wave that it is rung for.
    const wave = set === undefined ? undefined : this.waves + (set === this.before?.set ? 0 : 1);
    const isFresh = wave !== undefined && this.rung.get(who) !== wave;
    if (isFresh) {
      this.rung.set(who, wave);
      this.world.did(seat, 'toll');
    }
    const by = this.room.player(seat.id)?.name ?? '';
    for (const other of this.room.seats()) {
      if (!this.isOut(other) || !this.room.stands(other, bell, HEARD)) continue;
      this.send(other, { type: 'tolled', by, right: wave !== undefined, own: other === seat });
    }
    return undefined;
  }

  private glass(seat: Seat, now: StormNow): StormProblem | undefined {
    // It lies there while the pool is awake, and is cold sand after that.
    const splinter = now.awake ? splinterOf(this.rules, now) : undefined;
    if (!splinter) return 'none';
    if (!this.isOut(seat) || !this.room.stands(seat, splinter, this.rules.reach + REACH_SLACK)) {
      return 'away';
    }
    const who = seat.quests.owner;
    if (this.taken.get(who) === this.strikes) return 'taken';
    this.taken.set(who, this.strikes);
    this.world.did(seat, 'glass');
    this.send(seat, { type: 'glass' });
    return undefined;
  }

  /** On their own feet, out of doors. */
  private isOut(seat: Seat): boolean {
    return !seat.inside && !seat.aboard && this.room.player(seat.id) !== undefined;
  }

  private send(seat: Seat, message: StormMessage): void {
    this.room.send(seat, ROOM.storm, message);
  }
}
