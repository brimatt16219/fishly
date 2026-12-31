import type { Corner } from '@fishly/content';
import { GRACEFALL_AT, ISLETS } from '@fishly/content/lanternquay';
import { inside } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { Mirror } from '../skyglass/Mirror';
import type { SkyglassFrame } from '../skyglass/Skyglass';
import { acrossTheSky, mirroredSkyAt } from '../skyglass/skyColors';
import { SEEN_FAR } from '../view/seen';

/** How far from the edge of a water things are mirrored in it, in metres. */
const MIRRORS_WITHIN = 26;
/** From this far under a water on, and this far over it, a player is level with it. */
const LEVEL = { under: 2.4, over: 3.6 } as const;
/** What they keep of the sky: they are deep, and nobody has cleaned them. */
const KEEPS = [0.3, 0.42, 0.46] as const;

interface Reach {
  y: number;
  outlines: readonly (readonly Corner[])[];
  mirror: Mirror;
}

const awayFrom = (outline: readonly Corner[], x: number, z: number): number => {
  const [xs, zs] = [outline.map(([at]) => at), outline.map(([, at]) => at)];
  const dx = Math.max(Math.min(...xs) - x, 0, x - Math.max(...xs));
  const dz = Math.max(Math.min(...zs) - z, 0, z - Math.max(...zs));
  return Math.hypot(dx, dz);
};

/**
 * The still waters of Gracefall: the long pools and the round one in the hedges, which lie level
 * with each other, and the rain on the floor of the ballroom. The great dome stands upside down in
 * them. They are made as the mirror of Skyglass Flats is, only darker.
 */
export class StillWaters {
  readonly group = new THREE.Group();
  private readonly reaches: readonly Reach[];
  private nearest: Reach | undefined;

  constructor(pictures: { color: THREE.Texture; glow: THREE.Texture }) {
    this.group.name = 'still-waters';
    const byHeight = new Map<number, (readonly Corner[])[]>();
    for (const { pools = [], part } of ISLETS) {
      if (part?.of !== 'gracefall') continue;
      for (const { y, outline, still } of pools) {
        if (still) byHeight.set(y, [...(byHeight.get(y) ?? []), outline]);
      }
    }
    this.reaches = [...byHeight].map(([y, outlines]) => {
      const mirror = new Mirror(outlines, { x: 0, y, z: 0 }, pictures, KEEPS);
      mirror.mesh.name = `still-water-${y}`;
      this.group.add(mirror.mesh);
      return { y, outlines, mirror };
    });
    this.group.visible = false;
  }

  /** The height of the water that the mirrored picture is taken from, if a player is by one. */
  get level(): number | undefined {
    return this.nearest?.y;
  }

  covers(x: number, z: number): boolean {
    return this.reachAt(x, z) !== undefined;
  }

  ring(x: number, z: number): void {
    this.reachAt(x, z)?.mirror.ring(x, z);
  }

  private reachAt(x: number, z: number): Reach | undefined {
    return this.reaches.find(({ outlines }) => outlines.some((one) => inside(one, x, z)));
  }

  update(frame: Omit<SkyglassFrame, 'others' | 'dark'>): void {
    const { player, hour, picture } = frame;
    const { x, y, z } = player;
    this.group.visible =
      Math.hypot(x - GRACEFALL_AT.x, z - GRACEFALL_AT.z) < SEEN_FAR + MIRRORS_WITHIN + 100;
    this.nearest = undefined;
    if (!this.group.visible) return;
    for (const reach of this.reaches) {
      if (y < reach.y - LEVEL.under || y > reach.y + LEVEL.over) continue;
      if (reach.outlines.some((one) => awayFrom(one, x, z) < MIRRORS_WITHIN)) this.nearest = reach;
    }
    const sky = mirroredSkyAt(hour);
    const disc = { across: acrossTheSky(hour), isMoon: hour < 5.8 || hour >= 20 };
    for (const reach of this.reaches) {
      reach.mirror.update(frame, sky, disc, frame.weather, {
        ...picture,
        mirrored: picture.mirrored && reach === this.nearest,
      });
    }
  }
}
