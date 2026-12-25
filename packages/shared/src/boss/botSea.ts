import type { Boat, SeaBoss } from '@fishly/content';
import { hookAt, towed } from '../playtest/tow.ts';
import type { Random } from '../random.ts';
import { DRIFT, EMPTY_WATER, oneTurn, type Pose, type Sailing, type Steer, sail } from '../sail.ts';
import type { BotFeet } from './botFeet.ts';
import type { BossEvent, FightBoat } from './fight.ts';
import type { Mark, Spot } from './marks.ts';
import { foamReaches, lineOf, onItsWay, onSeaWall, type Swim, seaAt, towOf } from './seaWay.ts';

/** How stand-ins fight at sea: one from the wall on its feet, one from a boat of its own. */

/** The middle of the wall a stand-in keeps to, as corners of the way along it. */
const middleOf = ({ arena }: SeaBoss): Spot => {
  const { wall } = arena;
  const x = wall.reduce((sum, [at]) => sum + at, 0) / wall.length;
  return { x, z: wall.reduce((sum, [, at]) => sum + at, 0) / wall.length };
};

export function wallFeet(boss: SeaBoss, random: Random): BotFeet {
  const middle = middleOf(boss);
  const spots: Spot[] = [];
  const [first = [0, 0]] = boss.arena.wall;
  for (let dx = -40; dx <= 40; dx += 0.8) {
    for (let dz = -12; dz <= 12; dz += 0.8) {
      const spot = { x: middle.x + dx, z: middle.z + dz };
      if (onSeaWall(boss, spot)) spots.push(spot);
    }
  }
  const start = spots[Math.floor(random() * spots.length)] ?? { x: first[0], z: first[1] };
  const nearest = (to: Spot, isFree: (spot: Spot) => boolean): Spot | undefined => {
    let best: Spot | undefined;
    let least = Number.POSITIVE_INFINITY;
    for (const spot of spots) {
      const away = Math.hypot(spot.x - to.x, spot.z - to.z);
      if (away >= least || !isFree(spot)) continue;
      [least, best] = [away, spot];
    }
    return best;
  };
  return {
    start,
    back: (from) => [nearest(from, () => true) ?? start],
    holds: (spot) => onSeaWall(boss, spot),
    hear() {},
    before: () => undefined,
    wayOut(at, marks) {
      const struck = (spot: Spot): boolean =>
        marks.some(
          ({ kind, size, x, z }) =>
            kind === 'circle' && Math.hypot(spot.x - x, spot.z - z) <= size + 0.2,
        );
      return struck(at) ? nearest(at, (spot) => !struck(spot)) : undefined;
    },
    step(from, to, far) {
      const away = Math.hypot(to.x - from.x, to.z - from.z);
      const share = away > far ? far / away : 1;
      const at = { x: from.x + (to.x - from.x) * share, z: from.z + (to.z - from.z) * share };
      // The wall bends: along its edge, and not over it.
      const on = onSeaWall(boss, at) ? at : (nearest(at, () => true) ?? at);
      return { at: on, isThere: share === 1 };
    },
  };
}

/** It looks out so often, in seconds, and ahead in steps of so much. */
const LOOKS_EVERY = 0.25;
const LOOKS_STEP = 0.1;
/** Nearer than this to a wave it brings its bow round, in seconds. */
const TURNS_FOR = 6;

/** A stand-in's boat. */
export class BotHull {
  sailing: Sailing;
  private readonly boss: SeaBoss;
  private readonly boat: Boat;
  private readonly id: string;
  private swim: Swim | undefined;
  /** What the room's clock is ahead of its own. */
  private ahead = 0;
  private slot: number | undefined;
  private looksAt = 0;
  private steer: Steer = DRIFT;

  constructor(boss: SeaBoss, boat: Boat, id: string, random: Random) {
    [this.boss, this.boat, this.id] = [boss, boat, id];
    const at = onItsWay(boss, (random() - 0.5) * 60);
    // On the inside of its way, looking along it.
    const [x, z] = [boss.arena.x, boss.arena.z];
    const inwards = 0.2 + random() * 0.15;
    this.sailing = {
      x: at.x + (x - at.x) * inwards,
      z: at.z + (z - at.z) * inwards,
      facing: at.facing,
      vx: 0,
      vz: 0,
      spin: 0,
    };
  }

  get place(): FightBoat {
    const { x, z, facing } = this.sailing;
    return { id: this.id, boat: this.boat, at: { x, z, facing }, helm: true, manned: true };
  }

  hear(event: BossEvent, now: number): void {
    if (event.type === 'swims') {
      this.swim = event.swim;
      this.ahead = event.now - now;
    } else if (event.type === 'tows') {
      this.slot = event.boats.find(({ id }) => id === this.id)?.slot;
    }
  }

  private head(now: number): Pose {
    return this.swim ? seaAt(this.boss, this.swim, now + this.ahead) : onItsWay(this.boss, 0);
  }

  isInReach(now: number): boolean {
    const { x, z } = this.head(now);
    return Math.hypot(x - this.sailing.x, z - this.sailing.z) < this.boss.tow.reach - 3;
  }

  /** One moment of it. `seen` are the marks it has noticed, with when each comes down. */
  go(now: number, seconds: number, seen: readonly { mark: Mark; at: number }[], idle: boolean) {
    const { boat, slot, swim } = this;
    if (now >= this.looksAt) {
      this.looksAt = now + LOOKS_EVERY;
      this.steer = idle
        ? DRIFT
        : slot === undefined
          ? this.sails(now, seen)
          : this.leans(now, seen);
    }
    const at = now + this.ahead;
    if (slot !== undefined && swim) {
      const { hook, rules } = towOf(this.boss, slot);
      const spot = hookAt(rules, hook, (moment) => seaAt(this.boss, swim, moment), at);
      if (spot) this.sailing = towed(rules, boat, this.sailing, this.steer, spot, seconds);
      return;
    }
    this.sailing = sail(boat, this.sailing, this.steer, seconds, EMPTY_WATER);
  }

  /** Towed: it leans the way that keeps it farthest from what comes up. */
  private leans(now: number, seen: readonly { mark: Mark; at: number }[]): Steer {
    const { swim, slot = 0, boss } = this;
    const points = seen.filter(({ mark, at }) => mark.kind === 'point' && at > now);
    if (points.length === 0 || !swim) return DRIFT;
    const { rules } = towOf(boss, slot);
    let best = 0;
    let most = Number.NEGATIVE_INFINITY;
    for (const turn of [0, this.steer.turn || 1, -(this.steer.turn || 1)]) {
      let clear = Number.POSITIVE_INFINITY;
      let going = this.sailing;
      let then = now;
      for (const { mark, at } of points) {
        for (; then < at; then += LOOKS_STEP) {
          const { hook } = lineOf(boss, slot);
          const spot = hookAt(rules, hook, (m) => seaAt(boss, swim, m), then + this.ahead);
          if (spot) going = towed(rules, this.boat, going, { ahead: 0, turn }, spot, LOOKS_STEP);
        }
        clear = Math.min(clear, Math.hypot(going.x - mark.x, going.z - mark.z) - mark.size);
      }
      if (clear > most + 0.5) [most, best] = [clear, turn];
      if (clear > 1.5) break;
    }
    return { ahead: 0, turn: best };
  }

  private towards(facing: number, ahead: number): Steer {
    const off = oneTurn(facing - this.sailing.facing);
    return { ahead, turn: Math.max(-1, Math.min(1, -off * 2)) };
  }

  /** Under its own sail: into the wave, out of the rounds, and near the beast. */
  private sails(now: number, seen: readonly { mark: Mark; at: number }[]): Steer {
    const { boss, sailing } = this;
    const inTime = seen.filter(({ mark, at }) => {
      const until = at + (mark.kind === 'foam' ? foamReaches(boss, mark, sailing) : 0) - now;
      return until > -0.6 && until < TURNS_FOR;
    });
    const rounds = inTime.filter(
      ({ mark }) =>
        mark.kind === 'bolt' && Math.hypot(mark.x - sailing.x, mark.z - sailing.z) < mark.size + 6,
    );
    const foam = inTime.find(({ mark }) => mark.kind === 'foam');
    if (foam) return this.towards(foam.mark.angle + Math.PI, 0.3);
    if (rounds.length > 0) {
      // Whichever way under sail takes it farthest from all of them by the time they land.
      let best: Steer = DRIFT;
      let most = Number.NEGATIVE_INFINITY;
      for (const turn of [0, 1, -1]) {
        for (const ahead of [1, 0, -1]) {
          let going = sailing;
          let then = now;
          let clear = Number.POSITIVE_INFINITY;
          for (const { mark, at } of rounds) {
            for (; then < at + 0.3; then += LOOKS_STEP) {
              going = sail(this.boat, going, { ahead, turn }, LOOKS_STEP, EMPTY_WATER);
            }
            clear = Math.min(clear, Math.hypot(going.x - mark.x, going.z - mark.z) - mark.size);
          }
          if (clear > most + 0.1) [most, best] = [clear, { ahead, turn }];
        }
      }
      return best;
    }
    const head = this.head(now);
    const [dx, dz] = [head.x - sailing.x, head.z - sailing.z];
    const far = Math.hypot(dx, dz);
    // Somewhere between too near and out of reach, going the way it goes.
    if (far > boss.tow.reach * 0.55) return this.towards(Math.atan2(dx, dz), 1);
    return this.towards(head.facing, far < 12 ? 0 : 0.35);
  }
}
