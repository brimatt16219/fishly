import type { HuntThing } from '@fishly/content';
import type { HuntRun } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'flight' }>;

/** A step that has no factor with any count of rays there is, so that they do not come down in a row. */
const SHUFFLE = 17;
/** Metres that they lie off the line by, to one side of it or the other. */
const STRAYS = [0, 1.1, -0.9, 0.5, -1.4] as const;

/** Where one of so many comes down, as a share along the shore and metres off it. */
export function raySpot({ shore }: Pick<Rules, 'shore'>, ray: number, count: number) {
  const lengths = shore.slice(1).map(([x, z], i) => {
    const [fromX, fromZ] = shore[i] ?? [x, z];
    return Math.hypot(x - fromX, z - fromZ);
  });
  let left = ((ray + 0.5) / count) * lengths.reduce((sum, one) => sum + one, 0);
  const off = STRAYS[ray % STRAYS.length] ?? 0;
  for (const [i, long] of lengths.entries()) {
    const [a, b] = [shore[i], shore[i + 1]];
    if (!a || !b) break;
    if (left <= long || i === lengths.length - 1) {
      const share = left / long;
      const [dx, dz] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
      return {
        x: a[0] + (b[0] - a[0]) * share - dz * off,
        z: a[1] + (b[1] - a[1]) * share + dx * off,
      };
    }
    left -= long;
  }
  return { x: shore[0]?.[0] ?? 0, z: shore[0]?.[1] ?? 0 };
}

/** Seconds from the first breath until one of so many lies on the water. */
export const rayLands = (
  { glides, follows }: Pick<Rules, 'glides' | 'follows'>,
  ray: number,
  count: number,
): number => glides + (follows * ((ray * SHUFFLE) % count)) / count;

/** How far a spot is from the shore they come down on, in metres. */
export function fromShore({ shore }: Pick<Rules, 'shore'>, x: number, z: number): number {
  let least = Number.POSITIVE_INFINITY;
  shore.slice(1).forEach(([bx, bz], i) => {
    const [ax, az] = shore[i] ?? [bx, bz];
    const [dx, dz] = [bx - ax, bz - az];
    const share = Math.min(
      1,
      Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)),
    );
    least = Math.min(least, Math.hypot(ax + dx * share - x, az + dz * share - z));
  });
  return least;
}

/**
 * The Ash Flight: glowing rays glide down over a shore, one after another, and lie on the
 * water. Whoever hooks one has it to themselves, and only so long until it is stone: that
 * is found where the fight is played (`FishingHost`). There are more rays than players.
 */
export class Flight extends Thing<Rules> {
  private readonly count: number;
  private readonly gone = new Set<number>();

  constructor(run: HuntRun, rules: Rules, players: number) {
    super(run, rules);
    this.count = Math.min(rules.most, rules.least + rules.each * (players - 1));
  }

  begin(now: number): void {
    this.run.enter('falls', now);
  }

  tick(now: number): void {
    const { run, rules } = this;
    if (run.mood === 'falls' && now - run.startedAt >= rules.glides + rules.follows) {
      run.enter('cools', now);
    }
  }

  override hold(x: number, z: number, now: number): number | undefined {
    const { run, rules, count } = this;
    if (run.isOver) return undefined;
    let best: number | undefined;
    let least = run.hunt.reach;
    for (let ray = 0; ray < count; ray++) {
      if (this.gone.has(ray) || now - run.startedAt < rayLands(rules, ray, count)) continue;
      const at = raySpot(rules, ray, count);
      const away = Math.hypot(at.x - x, at.z - z);
      if (away <= least) [best, least] = [ray, away];
    }
    return best;
  }

  override take(one: number): void {
    this.gone.add(one);
  }

  override giveBack(one: number): void {
    this.gone.delete(one);
  }

  override get sight(): ThingSight {
    return { count: this.count, taken: [...this.gone], next: 0 };
  }
}
