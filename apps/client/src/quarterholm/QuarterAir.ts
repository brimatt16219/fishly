import type { Season } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { Falling, type FallingFrame } from '../weather/Falling';
import { SEASON_LOOKS } from '../weather/looks';
import { inQuarter, MIDDLE, SEEN_WITHIN } from './seasons';

/** A frame of air: what `Falling` needs, but for how fast and how many, which each season has its own of. */
export interface AirFrame extends Omit<FallingFrame, 'velocity' | 'density'> {
  /** Where the camera looks. */
  focus: THREE.Vector3;
  /** Which way the wind blows, x and z, and how hard, 0 to 1. */
  wind: THREE.Vector2;
  blown: number;
  /** The share of what drifts that is drawn. */
  share: number;
}

/** Times as thick as the same season is elsewhere: here it is the whole of the place. */
const THICKER: Readonly<Record<Season, number>> = {
  spring: 2.2,
  summer: 2,
  autumn: 1.9,
  winter: 1.8,
};
const MOST = 700;

/**
 * Petals, seeds, leaves and snow over Quarterholm, each only over its own
 * quarter, so that snow falls up to the line and not a flake over it. Every
 * piece goes by where it is in the world, whatever the camera does.
 */
export class QuarterAir {
  readonly group = new THREE.Group();
  private readonly seasons = (['spring', 'summer', 'autumn', 'winter'] as const).map((season) => {
    const { drift } = SEASON_LOOKS[season];
    const falling = new Falling({ most: MOST, opacity: 1, within: (xz) => inQuarter(xz, season) });
    falling.setColors(drift.colors);
    falling.size.value.set(...drift.size);
    falling.sway.value = drift.sway;
    falling.turns.value = drift.turns ? 1 : 0;
    this.group.add(falling.mesh);
    return { season, drift, falling };
  });
  private readonly velocity = new THREE.Vector3();

  update(delta: number, seconds: number, frame: AirFrame): void {
    const { focus, wind, blown, share } = frame;
    this.group.visible = Math.hypot(focus.x - MIDDLE.x, focus.z - MIDDLE.z) < SEEN_WITHIN;
    if (!this.group.visible) return;
    for (const { season, drift, falling } of this.seasons) {
      const carried = blown * drift.carried;
      this.velocity.set(wind.x * carried, -drift.fall, wind.y * carried);
      falling.update(delta, seconds, {
        ...frame,
        velocity: this.velocity,
        density: drift.count * THICKER[season] * share,
      });
    }
  }
}
