import type { Boat, ChoirRules } from '@fishly/content';
import {
  type ChoirMessage,
  type ChoirRequest,
  Course,
  goesDown,
  oneTurn,
  type PoolStretch,
  type Pose,
  type Ring,
  RoomClock,
  ringAt,
  type Sailing,
  type Steer,
  swirled,
  type Waters,
  wayOut,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ChoirEffect } from '../audio/choirRecipes';
import type { SeaMark } from '../ui/SeaMarks';
import { Whirl } from './Whirl';

/** Seconds between two words to the room from a helm by a whirlpool: it lets a boat be that says nothing for two. */
const SAYS_EVERY = 0.4;
/** Seconds that one takes to open and to close. */
const OPENS = 3;
/** Seconds after the way down is over in which the room must have said where one is. */
const PATIENCE = 6;
/** How far before the boat the way out is marked, in metres. */
const AHEAD = 9;
/** One is drawn while it is so near, in metres. */
const SEEN = 130;

export interface WhirlBoats {
  of(id: string): { boat: Boat; at: Pose } | undefined;
  sink(id: string, metres: number): void;
}

export interface WhirlEvents {
  boats: WhirlBoats;
  ownId: () => string | undefined;
  ask: (request: ChoirRequest) => void;
  /** Seconds on the clock that boats are drawn by. */
  page: () => number;
  say: (words: string, lasts?: number) => void;
  play: (effect: ChoirEffect) => void;
  playAt: (effect: ChoirEffect, x: number, z: number, size?: number) => void;
  shake: (pixels: number, seconds: number) => void;
}

export interface WhirlFrame {
  delta: number;
  player: THREE.Vector3;
  /** Whose deck the player is on, if on one. */
  aboard: string | undefined;
}

interface Pool {
  id: string;
  course: Course<PoolStretch['kind']>;
  shape: Whirl;
  free: ReadonlySet<string>;
  down: Map<string, { at: number; from: Pose }>;
  hums: number;
  open: number;
}

/**
 * The whirlpools by the Spire of the Sunken Choir, on the page: how they look and sound,
 * how the player's own boat goes in one, and the way down. The room makes their courses and
 * says whom one has taken; the rules of the water are in `packages/shared/src/playtest/whirl.ts`.
 */
export class WhirlShow {
  readonly group = new THREE.Group();
  private readonly clock = new RoomClock();
  private readonly pools = new Map<string, Pool>();
  private touchedAt = 0;
  private saidAt = 0;
  private ring: Ring = 'none';
  private isTold = false;
  /** When the player's boat was taken, on the page's clock, until the room has put them down somewhere. */
  private takenAt: number | undefined;
  private readonly marked = new THREE.Vector3();

  constructor(
    private readonly rules: ChoirRules['whirl'],
    private readonly events: WhirlEvents,
  ) {
    this.group.name = 'choir-whirlpools';
  }

  // ------------------------------------------------------------ what the room says

  hear(message: ChoirMessage): void {
    const page = this.events.page();
    if ('now' in message) this.clock.hear(message.now, page);
    switch (message.type) {
      case 'whirls':
        this.clear();
        // Whoever comes near is at the wheel until they have let go of it for a while.
        this.touchedAt = page;
        for (const { id, stretches, free } of message.whirls) {
          const course = new Course<PoolStretch['kind']>();
          course.add(...stretches);
          const shape = new Whirl(this.rules.pool);
          this.group.add(shape.mesh);
          const down = new Map<string, { at: number; from: Pose }>();
          this.pools.set(id, { id, course, shape, free: new Set(free), down, hums: 0, open: 0 });
        }
        break;
      case 'drifts':
        this.pools.get(message.id)?.course.add(...message.stretches);
        break;
      case 'free': {
        const pool = this.pools.get(message.id);
        if (pool) pool.free = new Set(message.boats);
        break;
      }
      case 'taken':
        this.pools.get(message.id)?.down.set(message.boat, { at: message.at, from: message.from });
        break;
      case 'landed':
        this.takenAt = undefined;
        this.events.say(this.rules.words[message.suit ? 'down' : 'without'], 8);
        break;
    }
  }

  clear(): void {
    for (const { shape } of this.pools.values()) {
      shape.mesh.removeFromParent();
      shape.mesh.geometry.dispose();
    }
    this.pools.clear();
  }

  // ------------------------------------------------------------ the player's own boat

  /** Sails the player's own boat where the water has a part in it. */
  sails(boat: Boat, at: Sailing, steer: Steer, seconds: number, sea: Waters): Sailing | undefined {
    const own = this.events.ownId();
    if (this.pools.size === 0 || own === undefined) return undefined;
    const now = this.events.page();
    if (steer.ahead !== 0 || steer.turn !== 0) this.touchedAt = now;
    const t = this.clock.at(now);
    for (const { course, down, free } of this.pools.values()) {
      const mid = course.at(t);
      if (!mid) continue;
      const taken = down.get(own);
      if (taken) {
        const { x, z, facing } = goesDown(this.rules.rules, taken.from, mid, t - taken.at);
        return { x, z, facing, vx: 0, vz: 0, spin: 0 };
      }
      if (free.has(own) || Math.hypot(at.x - mid.x, at.z - mid.z) > this.rules.pool.curl) continue;
      return swirled(this.rules.rules, this.rules.pool, mid, boat, at, steer, seconds, sea);
    }
    return undefined;
  }

  // ------------------------------------------------------------ one frame

  update({ delta, player, aboard }: WhirlFrame): void {
    const page = this.events.page();
    if (this.takenAt !== undefined && page - this.takenAt > this.rules.rules.sinks + PATIENCE) {
      this.takenAt = undefined;
    }
    if (this.pools.size === 0) return;
    const own = this.events.ownId();
    if (own !== undefined && aboard === own && page - this.saidAt > SAYS_EVERY) {
      this.saidAt = page;
      this.events.ask({ type: 'here', idle: Math.max(0, page - this.touchedAt) });
    }
    const t = this.clock.at(page);
    let ring: Ring = 'none';
    for (const pool of this.pools.values()) {
      const mid = pool.course.at(t);
      if (!mid) continue;
      const far = Math.hypot(player.x - mid.x, player.z - mid.z);
      this.draw(pool, mid, t, far, delta);
      this.hum(pool, mid, far, delta);
      if (aboard === undefined || pool.free.has(aboard)) continue;
      const taken = pool.down.get(aboard);
      if (taken && this.takenAt === undefined && t - taken.at < this.rules.rules.sinks) {
        this.takenAt = page - Math.max(0, t - taken.at);
        this.events.play('whirlTakes');
        this.events.shake(2, 0.6);
      }
      if (far < this.rules.pool.curl) ring = ringAt(this.rules.rules, this.rules.pool, far);
    }
    this.tell(ring);
  }

  private draw(pool: Pool, mid: Pose, t: number, far: number, delta: number): void {
    const closes = pool.course.on(t)?.kind === 'closes';
    pool.open = Math.min(1, Math.max(0, pool.open + ((closes ? -1 : 1) * delta) / OPENS));
    pool.shape.mesh.position.x = mid.x;
    pool.shape.mesh.position.z = mid.z;
    pool.shape.update(t, far < SEEN ? pool.open * (2 - pool.open) : 0);
    const { sinks, after } = this.rules.rules;
    for (const [id, { at, from }] of pool.down) {
      if (t - at < sinks + 1) {
        this.events.boats.sink(id, goesDown(this.rules.rules, from, mid, t - at).depth);
      } else if (t - at > after) {
        this.events.boats.sink(id, 0);
        pool.down.delete(id);
      }
    }
  }

  /** It hums on one note, and quicker the nearer one is. */
  private hum(pool: Pool, mid: Pose, far: number, delta: number): void {
    const { heard } = this.rules.rules;
    pool.hums -= delta;
    if (far > heard || pool.hums > 0 || pool.down.size > 0) return;
    pool.hums = 0.7 + (far / heard) * 2.8;
    this.events.playAt('whirlHums', mid.x, mid.z, 2);
  }

  private tell(ring: Ring): void {
    if (ring === this.ring) return;
    const was = this.ring;
    this.ring = ring;
    if (this.takenAt !== undefined) return;
    if (ring === 'curl' && was === 'none' && !this.isTold) {
      this.isTold = true;
      this.events.say(this.rules.words.first, 7);
    } else if (ring === 'pull') {
      this.events.say('It draws you in! Steer out, after the arrow, or let it have you.', 5);
    } else if (ring === 'none' && was === 'curl') {
      this.events.say('The water lets go of the boat.', 3);
    }
  }

  // ------------------------------------------------------------ for the page

  /** The way out, a little ahead of the boat, for the marker in the world. */
  get out(): THREE.Vector3 | undefined {
    const own = this.events.ownId();
    const at = own === undefined ? undefined : this.events.boats.of(own)?.at;
    if (!at || own === undefined || (this.ring !== 'pull' && this.ring !== 'curl'))
      return undefined;
    const t = this.clock.at(this.events.page());
    for (const { course, free, down } of this.pools.values()) {
      const mid = course.at(t);
      if (!mid || free.has(own) || down.has(own)) continue;
      if (Math.hypot(at.x - mid.x, at.z - mid.z) > this.rules.pool.curl) continue;
      const way = oneTurn(wayOut(at, mid));
      return this.marked.set(at.x + Math.sin(way) * AHEAD, 0.6, at.z + Math.cos(way) * AHEAD);
    }
    return undefined;
  }

  /** The arrows at the edge of the screen to those that are near, for whoever is afloat. */
  marks(x: number, z: number): SeaMark[] {
    const now = this.events.page();
    const { heard, blinks } = this.rules.rules;
    return [...this.pools.values()].flatMap(({ course }): SeaMark[] => {
      const mid = course.at(this.clock.at(now));
      if (!mid) return [];
      const away = Math.hypot(mid.x - x, mid.z - z);
      if (away > heard) return [];
      // Within so many metres its name blinks.
      const isOut = away < blinks && Math.floor(now * 2.5) % 2 === 1;
      return [{ name: isOut ? '!!!!' : 'Whirlpool', x: mid.x, z: mid.z, away }];
    });
  }

  /** How dark it is round the picture on the way down, from 0 to 1, until the room has put one down. */
  get closing(): number {
    if (this.takenAt === undefined) return 0;
    return Math.min(1, (this.events.page() - this.takenAt) / this.rules.rules.sinks);
  }
}
