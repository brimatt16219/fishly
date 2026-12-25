import type { BedBoss } from '@fishly/content';
import type { Random } from '../random.ts';
import { atBed, type BedFloor, bedBreathAt, byHook, gripAt, onBed } from './bedWay.ts';
import type { BotSkill } from './bot.ts';
import type { NaveFeet } from './botNave.ts';
import type { Mark, Spot } from './marks.ts';

/** How far from the water a stand-in walks round it, in metres. */
const ROUND = 1.6;

/**
 * At the Bedside: round the water and never through it, to a hold on the great line, and
 * still while an eye is open. It pulls as he breathes in, and one that is not paying
 * attention now and then too late. At last it lays a hand on the hook.
 */
export function bedFeet(
  boss: BedBoss,
  random: Random,
  id: string,
  { sees, misses, heeds }: BotSkill,
): NaveFeet {
  const { arena, haul, depths } = boss;
  let floor: BedFloor | undefined;
  /** Its own clock against the room's, and as it last looked. */
  let offset = 0;
  let last = 0;
  let stillUntil = 0;
  /** The breath it looked at last, and seconds into it at which it pulls. */
  let breath = -1;
  let pulls = 0;
  const number = Number(id.replace(/\D/g, '')) || 0;
  const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.z - b.z);
  const xs = arena.pool.map(([x]) => x);
  const zs = arena.pool.map(([, z]) => z);
  const [west, east] = [Math.min(...xs), Math.max(...xs)];
  const [north, south] = [Math.min(...zs), Math.max(...zs)];
  /** It is all but round, so an oval does for feet. */
  const inPool = (spot: Spot, more = 0): boolean => {
    const x = (spot.x - arena.x - (west + east) / 2) / ((east - west) / 2 + more);
    const z = (spot.z - arena.z - (north + south) / 2) / ((south - north) / 2 + more);
    return x * x + z * z < 1;
  };
  const crosses = (from: Spot, to: Spot): boolean => {
    const steps = Math.ceil(away(from, to) / 0.5);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const spot = { x: from.x + (to.x - from.x) * t, z: from.z + (to.z - from.z) * t };
      if (inPool(spot)) return true;
    }
    return false;
  };
  const corners = arena.pool.map(([x, z]) => {
    const [mx, mz] = arena.lies;
    const far = Math.hypot(x - mx, z - mz);
    const out = (far + ROUND) / far;
    return atBed(boss, [mx + (x - mx) * out, mz + (z - mz) * out]);
  });
  const isStruck = (spot: Spot, marks: readonly Mark[]): boolean =>
    marks.some((mark) => mark.kind === 'circle' && away(mark, spot) <= mark.size + 0.1);
  const start = (): Spot => atBed(boss, [random() * 6 - 3, 18.5 + random() * 3]);

  return {
    start: start(),
    back: () => [start()],
    holds: (spot) => onBed(boss, spot),
    hear(event) {
      if (event.type !== 'bed') return;
      floor = event;
      offset = last - event.now;
    },
    before: () => undefined,
    lets() {
      const mark = floor?.mark ?? depths.marks.length - 1;
      // Now and then it lets go a mark too soon.
      const at = random() < misses / 3 ? Math.max(0, mark - 1) : mark;
      return (at + 0.5) / depths.marks.length;
    },
    wayOut(at, marks) {
      // While an eye is open it stays where it is, unless something comes down there.
      if (marks.some(({ kind }) => kind === 'hush')) stillUntil = last + 0.25;
      if (!isStruck(at, marks)) return stillUntil > last ? at : undefined;
      let best: Spot | undefined;
      let least = Number.POSITIVE_INFINITY;
      for (let i = 0; i < 24; i++) {
        const angle = (i / 24) * Math.PI * 2;
        for (const out of [1, 1.6, 2.2, 3, 4]) {
          const spot = { x: at.x + Math.sin(angle) * out, z: at.z + Math.cos(angle) * out };
          if (out >= least || !onBed(boss, spot)) continue;
          if (inPool(spot, 0.3) || isStruck(spot, marks)) continue;
          [best, least] = [spot, out];
        }
      }
      return best;
    },
    step(at, to, far) {
      let aim = to;
      if (crosses(at, to)) {
        const total = (spot: Spot): number =>
          away(at, spot) + away(spot, to) + (crosses(spot, to) ? 6 : 0);
        const open = corners.filter((spot) => away(at, spot) > 0.3 && !crosses(at, spot));
        aim = open.sort((a, b) => total(a) - total(b))[0] ?? to;
      }
      const metres = away(at, aim);
      const share = metres > far ? far / metres : 1;
      return {
        at: { x: at.x + (aim.x - at.x) * share, z: at.z + (aim.z - at.z) * share },
        isThere: aim === to && share === 1,
      };
    },
    works(at, now) {
      last = now;
      if (!floor || now < stillUntil) return undefined;
      // Each has a spot of its own, so that twenty do not all stand on one.
      const angle = number * 2.4;
      if (floor.hook) {
        if (floor.hook.by.includes(id)) return undefined;
        if (byHook(boss, at)) return { act: 'hook' };
        const { x, z } = atBed(boss, boss.hook.at);
        return { go: { x: x + Math.sin(angle) * 1.4, z: z + 0.9 + Math.cos(angle) * 0.7 } };
      }
      if (floor.pulls >= floor.needs) return undefined;
      if (gripAt(boss, at) === undefined) {
        const grips = haul.grips.map((grip) => atBed(boss, grip));
        const near = grips.sort((a, b) => away(at, a) - away(at, b))[number % 3 === 2 ? 1 : 0];
        return near && { go: { x: near.x + Math.sin(angle), z: near.z + Math.cos(angle) } };
      }
      if (floor.pulled.includes(id)) return undefined;
      const own = bedBreathAt(floor.breath, now - offset);
      if (own.number < 0) return undefined;
      if (own.number !== breath) {
        breath = own.number;
        const isLate = random() < (heeds ? misses / 2 : misses);
        pulls = isLate ? floor.breath.in + 0.7 + random() * 0.8 : sees * (0.7 + random() * 0.6);
      }
      return own.into < pulls || own.into > pulls + 1 ? undefined : { act: 'haul' };
    },
  };
}
