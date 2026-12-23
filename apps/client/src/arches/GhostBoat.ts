import type { Pose } from '@fishly/shared';
import { float, vertexColor } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';

/** How often a run is written down, in seconds, and the longest that is kept. */
const EVERY = 0.12;
const MOST = 1500;
/** The share of its pixels that are drawn. */
const SEEN = 0.55;

/** A run as it is kept: the boat, and where it was at every tick, in centimetres and hundredths of a radian. */
export interface Track {
  boat: string;
  at: number[];
}

/** A kept run read back, or nothing if it is not one. */
export function readTrack(text: string | null): Track | undefined {
  if (!text) return undefined;
  try {
    const { boat, at } = JSON.parse(text) as Partial<Track>;
    const sound =
      typeof boat === 'string' &&
      Array.isArray(at) &&
      at.length >= 6 &&
      at.length <= MOST * 3 &&
      at.every((one) => Number.isFinite(one));
    return sound ? { boat, at } : undefined;
  } catch {
    return undefined;
  }
}

/** Where a kept run was so many seconds after it began, or nothing once it is over. */
export function trackAt({ at }: Track, seconds: number): Pose | undefined {
  const tick = seconds / EVERY;
  const i = Math.floor(tick);
  const share = tick - i;
  const read = (from: number, one: number): number => at[from * 3 + one] ?? 0;
  if (i < 0 || (i + 2) * 3 > at.length) return undefined;
  const between = (one: number): number => read(i, one) + (read(i + 1, one) - read(i, one)) * share;
  // The shorter way round from one heading to the next.
  const turn = Math.atan2(
    Math.sin((read(i + 1, 2) - read(i, 2)) / 100),
    Math.cos((read(i + 1, 2) - read(i, 2)) / 100),
  );
  return { x: between(0) / 100, z: between(1) / 100, facing: read(i, 2) / 100 + turn * share };
}

/** Writes a run down as it is sailed. */
export class Tracker {
  readonly track: Track;

  constructor(boat: string) {
    this.track = { boat, at: [] };
  }

  /** Adds where the boat is, once for every tick that has passed since the run began. */
  add(seconds: number, { x, z, facing }: Pose): void {
    const { at } = this.track;
    while (at.length / 3 <= seconds / EVERY && at.length < MOST * 3) {
      at.push(Math.round(x * 100), Math.round(z * 100), Math.round(facing * 100));
    }
  }
}

/**
 * The player's last run, sailed again beside them by a pale boat that nobody
 * else sees. It is drawn by a pattern of pixels, so it stays as crisp as the
 * rest, and it stands in nobody's way.
 */
export class GhostBoat {
  readonly group = new THREE.Group();
  private readonly material: THREE.MeshBasicNodeMaterial;
  private shown = '';

  constructor(private readonly models: ModelLibrary) {
    const pale = new THREE.Color(PALETTE.spiritPale);
    this.material = new THREE.MeshBasicNodeMaterial();
    // Its own light and dark, all in one pale colour.
    const own = vertexColor().rgb;
    const bright = own.r.add(own.g).add(own.b).div(3).mul(0.6).add(0.45);
    this.material.colorNode = bright.mul(
      new THREE.Vector3(pale.r, pale.g, pale.b) as unknown as THREE.Node<'vec3'>,
    ) as unknown as THREE.Node<'vec3'>;
    this.material.maskNode = bayerThreshold().lessThan(float(SEEN));
    this.group.visible = false;
  }

  /** Puts it somewhere on the water, or away. */
  show(boat: string, at: Pose | undefined, height: number): void {
    this.group.visible = at !== undefined;
    if (!at) return;
    if (boat !== this.shown) {
      this.shown = boat;
      this.group.clear();
      for (const name of [`boat-${boat}`, `boat-${boat}-set`]) {
        if (!this.models.has(name)) continue;
        for (const { geometry } of this.models.partsOf(name)) {
          this.group.add(new THREE.Mesh(geometry, this.material));
        }
      }
    }
    this.group.position.set(at.x, height, at.z);
    this.group.rotation.y = at.facing;
  }
}
