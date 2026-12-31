import { LISTENERS, type ListenerRules, type MazeRules, TURNABOUT } from '@fishly/content';
import {
  awayFromMaze,
  goesTo,
  hedgesOf,
  isBare,
  mazeDay,
  mazeOf,
  newStands,
  ROOM,
  type WalkMap,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

export interface GracefallClocks {
  /** Seconds, on any clock that only goes forward. */
  now(): number;
  /** The number of the game's day. */
  day(): number;
  /** From 0 up to 1. */
  roll(): number;
}

/**
 * What Gracefall does by itself in one room: which maze each player walks in, and where the
 * Listeners stand. A new maze is for whoever comes to it; whoever is in one keeps it until they
 * are out. One Listener goes to another plinth only while nobody is near either.
 */
export class Gracefall {
  private readonly room: Around;
  private readonly clocks: GracefallClocks;
  private readonly maze: MazeRules;
  private readonly rules: ListenerRules;
  /** The day of each player's maze, and whether their page has heard of it. */
  private readonly days = new Map<string, { day: number; told: boolean }>();
  private stands: number[];
  /** When each of them thinks of going. */
  private readonly due: number[];
  private readonly told = new Set<string>();

  constructor(
    room: Around,
    clocks: GracefallClocks,
    maze: MazeRules = TURNABOUT,
    rules: ListenerRules = LISTENERS,
  ) {
    this.room = room;
    this.clocks = clocks;
    this.maze = maze;
    this.rules = rules;
    this.stands = newStands(rules, clocks.roll);
    this.due = this.stands.map(() => this.next());
  }

  private next(): number {
    const { least, most } = this.rules.stays;
    return this.clocks.now() + least + (most - least) * this.clocks.roll();
  }

  /** The day of the maze that a player walks in. */
  dayOf(seat: Seat): number {
    const has = this.days.get(seat.id);
    const isThere = !seat.aboard && !seat.inside;
    const day = mazeDay(this.maze, seat.placed, isThere ? has?.day : undefined, this.clocks.day());
    if (day !== has?.day) this.days.set(seat.id, { day, told: false });
    return day;
  }

  /** A map with the hedges on it that stand for a player, where they are near enough to matter. */
  on(walk: WalkMap, seat: Seat): WalkMap {
    const { x, z } = seat.placed;
    // Where they were last may be far from where they step ashore: it is told of from a good way off.
    if (awayFromMaze(this.maze, x, z) > this.maze.told) return walk;
    const day = this.dayOf(seat);
    return walk.laidWith(`maze ${day}`, () => hedgesOf(this.maze, mazeOf(this.maze, day)));
  }

  /** Time passes: who is near is told what is new, and a Listener may go. */
  tick(): void {
    const { plinths, statues, told } = this.rules;
    const [middle] = [plinths[0]];
    const seats = [...this.room.seats()];
    const here = new Set(seats.map(({ id }) => id));
    for (const id of [...this.days.keys()]) if (!here.has(id)) this.days.delete(id);
    const people = seats.filter(({ inside }) => !inside).map(({ placed }) => placed);
    let hasGone = false;
    for (let i = 0; i < statues; i++) {
      if (this.clocks.now() < (this.due[i] ?? 0)) continue;
      const to = goesTo(this.rules, this.stands, i, people, this.clocks.roll);
      // Seen just now: it thinks of it again at once when nobody looks.
      if (to === undefined) continue;
      this.stands[i] = to;
      this.due[i] = this.next();
      hasGone = true;
    }
    if (hasGone) this.told.clear();
    for (const seat of seats) {
      const { x, z } = seat.placed;
      const isNear = middle !== undefined && Math.hypot(x - middle.x, z - middle.z) <= told;
      if (!isNear) this.told.delete(seat.id);
      else if (!this.told.has(seat.id)) {
        this.told.add(seat.id);
        this.room.send(seat, ROOM.midway, { type: 'listeners', stands: this.stands });
      }
      if (awayFromMaze(this.maze, x, z) > this.maze.told) continue;
      const day = this.dayOf(seat);
      if (this.days.get(seat.id)?.told) continue;
      this.days.set(seat.id, { day, told: true });
      this.room.send(seat, ROOM.midway, { type: 'maze', day });
    }
  }

  /** The page came back, and has to hear it all again. */
  greet(seat: Seat): void {
    this.told.delete(seat.id);
    const has = this.days.get(seat.id);
    if (has) has.told = false;
  }

  /** Whether nobody stands on a plinth, so that one can read what is cut there. */
  isBare(plinth: string): boolean {
    return isBare(this.rules, this.stands, plinth);
  }

  /** For looking at it: they stand on these plinths, and stay a while. */
  force(stands: readonly number[]): void {
    const { plinths, statues } = this.rules;
    const all = [...new Set(stands)].filter((at) => plinths[at] !== undefined).slice(0, statues);
    if (all.length !== statues) return;
    this.stands = all;
    this.due.forEach((_, i) => {
      this.due[i] = this.next();
    });
    this.told.clear();
  }
}
