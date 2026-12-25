import type { IceBoss, RingBoss } from '@fishly/content';
import type { Random } from '../random.ts';
import type { BossEvent } from './fight.ts';
import {
  emptyFloor,
  type IceFloor,
  isHitOnIce,
  isWater,
  onFloor,
  sawsAt,
  stepsOnIce,
  wayDown,
  whyNotSaw,
} from './iceFloor.ts';
import { angleTo, inLair, isHitBy, type Mark, outAlong, type Spot } from './marks.ts';

/** How a stand-in gets about on what a boss is fought on. The rest of it (`bot.ts`) is the same everywhere. */
export interface BotFeet {
  /** Where it stands at first. */
  start: Spot;
  /** The way back into the fight from where somebody knocked out wakes. */
  back(from: Spot): Spot[];
  holds(spot: Spot): boolean;
  hear(event: BossEvent): void;
  /** Where it goes to be out of all these, if it stands in one. */
  wayOut(at: Spot, marks: readonly Mark[]): Spot | undefined;
  /** One step of so many metres towards that. */
  step(at: Spot, to: Spot, far: number): { at: Spot; isThere: boolean };
  /** What it needs before a line can be thrown: somewhere to go, a hole to saw, or nothing. */
  before(at: Spot): { go: Spot } | { saw: number } | undefined;
  /** The share of its line that it lets out, where that matters. */
  lets?(): number;
}

/** How near the edges of the ring it walks, as metres from the middle of the basin. */
const NEAR = 10.4;
const FAR = 14.2;

/** Round the ring of Ithmere, never across the basin. */
export function ringFeet(boss: RingBoss, random: Random): BotFeet {
  const { arena } = boss;
  const angle = random() * Math.PI * 2;
  const outOf = ({ x, z }: Spot): number => Math.hypot(x - arena.x, z - arena.z);
  return {
    start: outAlong(boss, angle, 11 + random() * 2),
    back: () => [outAlong(boss, arena.way.angle, 27), outAlong(boss, arena.way.angle, 14)],
    holds: (spot) => inLair(boss, spot),
    hear() {},
    before: () => undefined,
    wayOut(at, marks) {
      const struck = (spot: Spot): boolean => marks.some((mark) => isHitBy(boss, mark, spot));
      if (!struck(at)) return undefined;
      const turned = angleTo(boss, at);
      const out = outOf(at);
      let best: Spot | undefined;
      let least = Number.POSITIVE_INFINITY;
      for (let i = -24; i <= 24; i++) {
        for (const to of [NEAR, 11.2, 12.4, 13.4, FAR]) {
          const metres = Math.hypot((i * 0.5 * out) / 12, to - out);
          const spot = outAlong(boss, turned + (i * 0.5) / 12, to);
          if (metres >= least || struck(spot)) continue;
          [least, best] = [metres, spot];
        }
      }
      return best;
    },
    step(at, to, far) {
      const from = angleTo(boss, at);
      const [out, aim] = [outOf(at), outOf(to)];
      const goal = angleTo(boss, to);
      const turn = Math.atan2(Math.sin(goal - from), Math.cos(goal - from));
      const metres = Math.hypot(turn * out, aim - out);
      const share = metres > far ? far / metres : 1;
      return {
        at: outAlong(boss, from + turn * share, out + (aim - out) * share),
        isThere: share === 1,
      };
    },
  };
}

/** On ice: straight across it, round the trees and the water, and to a hole or a place for one. */
export function iceFeet(boss: IceBoss, random: Random): BotFeet {
  let floor: IceFloor = emptyFloor(boss);
  const { arena, hole } = boss;
  const at = (angle: number, out: number): Spot => ({
    x: arena.x + Math.sin(angle) * out,
    z: arena.z + Math.cos(angle) * out,
  });
  const start = at(random() * Math.PI * 2, 6 + random() * 5);
  /** Its own side of the light, so that twenty do not all stand on one spot. */
  const side = random() * Math.PI * 2;
  const isClear = (from: Spot, to: Spot): boolean => {
    const far = Math.hypot(to.x - from.x, to.z - from.z);
    for (let gone = 0.3; gone < far + 0.3; gone += 0.4) {
      const t = Math.min(1, gone / far);
      const spot = { x: from.x + (to.x - from.x) * t, z: from.z + (to.z - from.z) * t };
      if (isWater(boss, floor, spot)) return false;
    }
    return !floor.trees.some(
      (tree) => Math.hypot(tree.x - to.x, tree.z - to.z) < boss.trees.trunk + 0.3,
    );
  };
  return {
    start,
    back(from) {
      // On to the nearest piece of the floor that is there.
      let best = at(0, 12.5);
      let least = Number.POSITIVE_INFINITY;
      for (let i = 0; i < 24; i++) {
        const spot = at((i / 24) * Math.PI * 2, 12.5);
        const away = Math.hypot(spot.x - from.x, spot.z - from.z);
        if (away >= least || isWater(boss, floor, spot)) continue;
        [least, best] = [away, spot];
      }
      return [best];
    },
    holds: (spot) => onFloor(boss, spot),
    hear(event) {
      if (event.type === 'floor') floor = event;
    },
    before(from) {
      if (wayDown(boss, floor, from)) return undefined;
      const { heart } = floor;
      // A hole that is there already, before a new one.
      const open = floor.holes.find(
        ({ x, z }) => Math.hypot(x - heart.x, z - heart.z) <= hole.holds,
      );
      if (open) return { go: open };
      if (Math.hypot(heart.x - from.x, heart.z - from.z) < hole.holds - hole.ahead) {
        for (let i = 0; i < 12; i++) {
          const facing = side + (i / 12) * Math.PI * 2;
          if (!whyNotSaw(boss, floor, sawsAt(boss, from, facing))) return { saw: facing };
        }
      }
      for (let i = 0; i < 16; i++) {
        const angle = side + i * 2.4;
        const go = { x: heart.x + Math.sin(angle) * 4, z: heart.z + Math.cos(angle) * 4 };
        if (onFloor(boss, go, -1) && !whyNotSaw(boss, floor, sawsAt(boss, go, side))) {
          return { go };
        }
      }
      return { go: heart };
    },
    wayOut(from, marks) {
      const struck = (spot: Spot): boolean => marks.some((mark) => isHitOnIce(boss, mark, spot));
      if (!struck(from)) return undefined;
      let best: Spot | undefined;
      let least = Number.POSITIVE_INFINITY;
      for (let i = 0; i < 24; i++) {
        const angle = (i / 24) * Math.PI * 2;
        for (let out = 0.5; out < Math.min(least, 10); out += 0.5) {
          const spot = { x: from.x + Math.sin(angle) * out, z: from.z + Math.cos(angle) * out };
          if (!onFloor(boss, spot, -0.6)) break;
          if (struck(spot) || !isClear(from, spot)) continue;
          [least, best] = [out, spot];
          break;
        }
      }
      return best;
    },
    step(from, to, far) {
      const away = Math.hypot(to.x - from.x, to.z - from.z);
      const share = away > far ? far / away : 1;
      const next = { x: from.x + (to.x - from.x) * share, z: from.z + (to.z - from.z) * share };
      return { at: stepsOnIce(boss, floor, from, next), isThere: share === 1 };
    },
  };
}
