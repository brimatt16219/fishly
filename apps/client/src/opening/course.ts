import type { Corner } from '@fishly/content';
import type { Pose } from '@fishly/shared';

/** Seconds a rowed boat takes to get up its speed, and to lose it. */
const EASES = 2.2;
/** Points for each stretch between two corners. */
const FINE = 12;

/** A way over the water through a few corners, rounded, and how long it takes to be rowed. */
export class Course {
  readonly length: number;
  private readonly spots: { x: number; z: number; far: number }[] = [];

  constructor(
    corners: readonly Corner[],
    /** Metres a second. */
    private readonly pace: number,
  ) {
    const at = (i: number): Corner =>
      corners[Math.max(0, Math.min(corners.length - 1, i))] ?? [0, 0];
    let far = 0;
    for (let i = 0; i < corners.length - 1; i++) {
      for (let k = i === 0 ? 0 : 1; k <= FINE; k++) {
        const t = k / FINE;
        const bend = (axis: 0 | 1): number => {
          const [a, b, c, d] = [at(i - 1)[axis], at(i)[axis], at(i + 1)[axis], at(i + 2)[axis]];
          return (
            b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
          );
        };
        const spot = { x: bend(0), z: bend(1) };
        const last = this.spots.at(-1);
        if (last) far += Math.hypot(spot.x - last.x, spot.z - last.z);
        this.spots.push({ ...spot, far });
      }
    }
    this.length = far;
  }

  /** Seconds from one end to the other. */
  get takes(): number {
    return this.length / this.pace + EASES;
  }

  /** How far along it is after so many seconds, in metres: slowly off, and slowly there. */
  after(seconds: number): number {
    const t = Math.max(0, Math.min(this.takes, seconds));
    const ramp = (s: number): number => (this.pace * s * s) / (2 * EASES);
    if (t < EASES) return ramp(t);
    if (t > this.takes - EASES) return this.length - ramp(this.takes - t);
    return ramp(EASES) + (t - EASES) * this.pace;
  }

  /** Where a boat is after so many metres, with its bow along the way. */
  at(metres: number): Pose {
    const { spots } = this;
    const next = Math.max(
      1,
      spots.findIndex(({ far }) => far >= Math.min(metres, this.length)),
    );
    const [a, b] = [spots[next - 1], spots[next]];
    if (!a || !b) return { x: 0, z: 0, facing: 0 };
    const share = Math.max(0, Math.min(1, (metres - a.far) / (b.far - a.far || 1)));
    // Turned over a stretch longer than one between two points, so that it does not jerk round.
    const [from, to] = [
      spots[Math.max(0, next - 3)] ?? a,
      spots[Math.min(spots.length - 1, next + 2)] ?? b,
    ];
    return {
      x: a.x + (b.x - a.x) * share,
      z: a.z + (b.z - a.z) * share,
      facing: Math.atan2(to.x - from.x, to.z - from.z),
    };
  }
}
