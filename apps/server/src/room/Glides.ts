import type { AreaId, GlideRules } from '@fishly/content';
import {
  carryOf,
  GLIDES_RECORD,
  type GlideMessage,
  type GlidePath,
  type GlideProblem,
  glideFrom,
  glidePaths,
  glidePose,
  glidesOf,
  newQuest,
  type QuestRecord,
  ROOM,
  readGlideRequest,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther from the board than their page thinks a player may be, in metres. */
const REACH_SLACK = 0.6;

export interface GlidesRoom {
  /** Milliseconds on a clock that only goes forward. */
  now(): number;
  /** Something great is awake on this island. */
  isUp(area: AreaId): boolean;
  /** The page is told that they stand on the mat, and what that brings: a new place, a quest. */
  landed(seat: Seat): void;
  /** A way they had never been down: saved, with what it earns. */
  kept(seat: Seat, record: QuestRecord): void;
}

interface Ride {
  path: GlidePath;
  began: number;
}

/** One set of ways for each pair of rules: they take a moment to measure, and never change. */
const measured = new WeakMap<GlideRules, ReadonlyMap<string, GlidePath>>();

/**
 * Rides by glider (`packages/content/src/gliders.ts`). The room begins one, and shows the
 * player where the way says for as long as it lasts. For all rules they stand on the mat
 * from the first moment: whatever ends a ride before its time, such as a lost connection,
 * leaves them there, and nothing that they pass over can touch them.
 */
export class Glides {
  private readonly room: Around;
  private readonly host: GlidesRoom;
  private readonly paths: ReadonlyMap<string, GlidePath>;
  private readonly rides = new Map<string, Ride>();
  private readonly been = new Map<string, string[]>();

  constructor(room: Around, rules: GlideRules, host: GlidesRoom) {
    this.room = room;
    this.host = host;
    this.paths = measured.get(rules) ?? glidePaths(rules);
    measured.set(rules, this.paths);
  }

  private get rules(): GlideRules {
    return this.room.content.glides;
  }

  isGliding(id: string): boolean {
    return this.rides.has(id);
  }

  /** How many of the ways they have been down. */
  count(seat: Seat): number {
    return this.been.get(seat.id)?.length ?? 0;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.been.set(seat.id, glidesOf(this.rules, quests));
    this.greet(seat);
  }

  greet(seat: Seat): void {
    this.tell(seat, { type: 'been', courses: this.been.get(seat.id) ?? [] });
  }

  /** The connection dropped: they are down, and that ride does not count. */
  dropped(seat: Seat): void {
    if (this.stop(seat)) this.host.landed(seat);
  }

  left(seat: Seat): void {
    this.rides.delete(seat.id);
    this.been.delete(seat.id);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readGlideRequest(raw);
    if (!request || this.rides.has(seat.id)) return;
    const problem = this.problem(seat, request.course);
    if (problem) this.tell(seat, { type: 'refused', problem });
    else this.begin(seat, request.course);
  }

  private problem(seat: Seat, id: string): GlideProblem | undefined {
    const { room } = this;
    const { x, z } = seat.placed;
    const course = glideFrom(this.rules, x, z, REACH_SLACK);
    if (course?.id !== id || seat.aboard || seat.inside) return 'away';
    if (seat.host.busy || room.isTrading(seat)) return 'busy';
    if (room.isHeld(seat) || room.inFight(seat) || this.host.isUp(course.area)) return 'fight';
    return undefined;
  }

  private begin(seat: Seat, id: string): void {
    const path = this.paths.get(id);
    const player = this.room.player(seat.id);
    if (!path || !player) return;
    const { to } = path.course;
    const { facing } = path.at(path.seconds);
    seat.placed = { x: to[0], z: to[2], facing, at: performance.now() };
    seat.firm = { x: to[0], z: to[2] };
    delete seat.onPast;
    this.rides.set(seat.id, { path, began: this.host.now() });
    this.show(seat, path, 0);
    player.pose = glidePose(id);
    player.poses = (player.poses + 1) % 65536;
  }

  private show(seat: Seat, path: GlidePath, seconds: number): void {
    const player = this.room.player(seat.id);
    if (!player) return;
    const { x, z, facing } = path.at(seconds);
    player.x = x;
    player.z = z;
    player.facing = facing;
  }

  /** A few times a second: everybody in the air a little farther, or down. */
  tick(): void {
    const now = this.host.now();
    for (const [id, { path, began }] of [...this.rides]) {
      const seat = this.room.seat(id);
      const seconds = (now - began) / 1000;
      if (!seat) this.rides.delete(id);
      else if (seconds >= path.seconds) this.land(seat, path.course.id);
      else this.show(seat, path, seconds);
    }
  }

  /** The ride is over, wherever they are now. Says whether there was one. */
  stop(seat: Seat): boolean {
    if (!this.rides.delete(seat.id)) return false;
    const player = this.room.player(seat.id);
    if (player) player.pose = '';
    return true;
  }

  /** Down on the mat. Only a ride that was seen to its end counts. */
  private land(seat: Seat, id: string): void {
    this.stop(seat);
    this.host.landed(seat);
    const been = this.been.get(seat.id);
    // The wind and the ropes of Highlorn are there to be used, and nobody counts them.
    if (!been || been.includes(id) || carryOf(this.rules, id)) return;
    been.push(id);
    this.keep(seat, been, id);
  }

  private keep(seat: Seat, been: readonly string[], now?: string): void {
    const record = { ...newQuest(GLIDES_RECORD), count: been.length, found: [...been] };
    this.tell(seat, { type: 'been', courses: [...been], ...(now && { now }) });
    this.host.kept(seat, record);
  }

  /** Development tools: has them have been down the first so many ways. Fewer than before are not saved. */
  choose(seat: Seat, count: number): void {
    const been = this.rules.courses.slice(0, count).map(({ id }) => id);
    const isMore = been.length > this.count(seat);
    this.been.set(seat.id, been);
    if (isMore) this.keep(seat, been);
    else this.greet(seat);
  }

  private tell(seat: Seat, message: GlideMessage): void {
    this.room.send(seat, ROOM.glide, message);
  }
}
