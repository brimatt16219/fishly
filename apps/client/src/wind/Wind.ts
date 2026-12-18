import { float, renderGroup, sin, uniform, vec2 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import {
  GUST_FLOOR,
  GUST_SPACING,
  GUST_SPEED,
  GUST_WOBBLE,
  GUST_WOBBLE_RATE,
  GUST_WOBBLE_SPACING,
  gustAt,
} from './gust';

type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;

/**
 * The one wind that everything shares: grass, reeds and trees all lean the
 * same way and feel the same gusts.
 */
export class Wind {
  /** The way the wind blows, as a unit vector over the ground (x, z). */
  readonly direction = uniform(new THREE.Vector2(0.8, 0.6)).setGroup(renderGroup);
  /** 0 is still air, 1 a strong wind. */
  readonly strength = uniform(0.5).setGroup(renderGroup);
  readonly seconds = uniform(0).setGroup(renderGroup);

  setDirection(x: number, z: number): void {
    this.direction.value.set(x, z).normalize();
  }

  /** Call every frame with the game clock. */
  update(seconds: number): void {
    this.seconds.value = seconds;
  }

  /** How hard the wind pushes at a spot right now, 0 to 1. For game code. */
  pushAt(x: number, z: number): number {
    const { x: dx, y: dz } = this.direction.value;
    return gustAt(x, z, this.seconds.value, dx, dz) * this.strength.value;
  }

  /** The same as `pushAt`, for shaders. `xz` is a world position over the ground. */
  pushNode(xz: Vec2Node): FloatNode {
    return this.gustNode(xz).mul(this.strength);
  }

  /** Where the gusts are, whatever the wind's strength: low between them, 1 inside one. */
  gustNode(xz: Vec2Node): FloatNode {
    const along = xz.dot(this.direction);
    const across = xz.dot(vec2(this.direction.y.negate(), this.direction.x));
    const wobble = sin(
      across.mul((Math.PI * 2) / GUST_WOBBLE_SPACING).add(this.seconds.mul(GUST_WOBBLE_RATE)),
    ).mul(GUST_WOBBLE);
    const wave = sin(
      along
        .sub(this.seconds.mul(GUST_SPEED))
        .mul((Math.PI * 2) / GUST_SPACING)
        .add(wobble),
    );
    return float(GUST_FLOOR).add(
      wave
        .mul(0.5)
        .add(0.5)
        .mul(1 - GUST_FLOOR),
    );
  }
}
