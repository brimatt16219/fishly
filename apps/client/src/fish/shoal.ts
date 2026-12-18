import { createRandom } from '../util/random';

/** One dark fish shape under the surface. */
export interface FishShadow {
  x: number;
  z: number;
  /** Which way it points, in radians: 0 is along +Z, a quarter turn is along +X. */
  heading: number;
  /** Nose to tail, in metres. */
  length: number;
}

export interface ShoalDesign {
  seed: number;
  count: number;
  /** Length of each fish in metres. Fish vary a little around it. */
  fishLength: number;
  /** The middle of the patch of water the shoal wanders over. */
  homeX: number;
  homeZ: number;
  /** How far the shoal strays from home, in metres. */
  roam: number;
  /** How wide the group is, in metres. */
  spread: number;
  /** Roughly how fast it travels, in metres a second. */
  speed: number;
}

interface Member {
  /** Seconds this fish trails behind the leader. */
  lag: number;
  /** Where it sits to one side of the path, and how that drifts. */
  side: number;
  sway: number;
  swayRate: number;
  length: number;
}

/** A short step in time, used to find which way a fish is travelling. */
const LOOK_AHEAD = 0.1;

/**
 * A group of fish that wanders a patch of water. Where every fish is depends
 * only on the clock, never on what happened before, so any two computers with
 * the same clock draw the same shoal. In the real game the server will own
 * the clock and where shoals are.
 */
export class Shoal {
  readonly fish: FishShadow[];
  private readonly members: Member[];
  private readonly phaseX: number;
  private readonly phaseZ: number;

  constructor(private readonly design: ShoalDesign) {
    const random = createRandom(design.seed);
    this.phaseX = random() * Math.PI * 2;
    this.phaseZ = random() * Math.PI * 2;
    this.members = Array.from({ length: design.count }, () => ({
      lag: random() * (design.spread / Math.max(design.speed, 0.01)),
      side: (random() - 0.5) * design.spread,
      sway: random() * Math.PI * 2,
      swayRate: 0.3 + random() * 0.5,
      length: design.fishLength * (0.8 + random() * 0.4),
    }));
    this.fish = this.members.map((member) => ({ x: 0, z: 0, heading: 0, length: member.length }));
    this.update(0);
  }

  /** Moves every fish to where it is at this time on the game clock. */
  update(seconds: number): void {
    for (let i = 0; i < this.members.length; i++) {
      const member = this.members[i];
      const fish = this.fish[i];
      if (!member || !fish) continue;
      const [x, z] = this.place(member, seconds);
      const [aheadX, aheadZ] = this.place(member, seconds + LOOK_AHEAD);
      fish.x = x;
      fish.z = z;
      fish.heading = Math.atan2(aheadX - x, aheadZ - z);
    }
  }

  /** The point the whole shoal follows: a slow looping path round its home. */
  private path(seconds: number): [number, number] {
    const { homeX, homeZ, roam, speed } = this.design;
    const rate = speed / Math.max(roam, 0.01);
    return [
      homeX + Math.sin(seconds * rate + this.phaseX) * roam,
      homeZ + Math.sin(seconds * rate * 0.63 + this.phaseZ) * roam * 0.6,
    ];
  }

  private place(member: Member, seconds: number): [number, number] {
    const when = seconds - member.lag;
    const [x, z] = this.path(when);
    const [nextX, nextZ] = this.path(when + LOOK_AHEAD);
    // Step sideways from the path, at right angles to the way it runs.
    const along = Math.hypot(nextX - x, nextZ - z) || 1;
    const side = member.side + Math.sin(seconds * member.swayRate + member.sway) * 0.25;
    return [x + ((nextZ - z) / along) * side, z - ((nextX - x) / along) * side];
  }
}
