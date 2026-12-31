import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../../models/ModelLibrary';
import { PALETTE } from '../../models/palette';
import { createRandom } from '../../util/random';
import type { Sparks } from '../Sparks';

/*
 * The small storms that a rod has left over the water (`GearGives.leaves` with `of: 'storm'`): a
 * cloud that hangs there and turns a little, and fine rain under it. The rain on the water itself
 * is `LEFT_AURAS`. A look alone: who is under it is for the room to say.
 */

const MODEL = 'moment-storm';
const OVER = 5.2;
const SIZE = 1.7;
/** Drops in a second, and metres a second that they fall. */
const RAIN = { drops: 26, falls: 7, wide: 2.2 };

const random = createRandom(977);
const between = (least: number, most: number): number => least + random() * (most - least);
const DROPS = (['sparkWhite', 'sparkAqua', 'stormShallow'] as const).map(
  (paint) => new THREE.Color(PALETTE[paint]),
);

interface Hung {
  object: THREE.Object3D | undefined;
  x: number;
  z: number;
  age: number;
  goes: boolean;
}

export interface LyingStormOptions {
  models: ModelLibrary;
  sparks: Sparks;
  heightAt: (x: number, z: number) => number;
  right: () => THREE.Vector3;
}

export class LyingStorms {
  readonly group = new THREE.Group();
  private readonly hung = new Map<number, Hung>();

  constructor(private readonly options: LyingStormOptions) {
    this.group.name = 'lying-storms';
  }

  /** All that hang there now. What is not among them drifts off. */
  set(all: readonly { id: number; x: number; z: number }[]): void {
    for (const [id, one] of this.hung) {
      if (!all.some((now) => now.id === id)) this.leave(one);
    }
    for (const { id, x, z } of all) {
      if (!this.hung.has(id)) {
        this.hung.set(id, { object: undefined, x, z, age: 0, goes: false });
      }
    }
  }

  private leave(one: Hung): void {
    if (one.goes) return;
    one.goes = true;
    one.age = 0;
  }

  /** Call every frame. */
  update(delta: number): void {
    const { models, sparks } = this.options;
    for (const [id, one] of this.hung) {
      if (!one.object) {
        // Until its file is here it is only the rain on the water.
        if (!models.has(MODEL) || !models.ready(MODEL)) continue;
        one.object = models.spawn(MODEL, 0, undefined, true);
        one.object.traverse((part) => {
          part.castShadow = false;
        });
        this.group.add(one.object);
      }
      one.age += delta;
      const part = Math.min(1, one.age / 1.2);
      const seen = one.goes ? 1 - part : part;
      if (one.goes && part >= 1) {
        this.group.remove(one.object);
        this.hung.delete(id);
        continue;
      }
      const ground = this.options.heightAt(one.x, one.z);
      const { x, z } = this.options.right();
      one.object.position.set(one.x, ground + OVER + Math.sin(one.age * 0.8) * 0.15, one.z);
      one.object.rotation.y = Math.atan2(-z, x);
      one.object.scale.setScalar(Math.max(0.01, seen * SIZE));
      if (random() < delta * RAIN.drops * sparks.share * seen) {
        sparks.add({
          x: one.x + between(-RAIN.wide, RAIN.wide),
          y: ground + OVER - 0.2,
          z: one.z + between(-RAIN.wide, RAIN.wide) * 0.6,
          vy: -RAIN.falls,
          life: OVER / RAIN.falls,
          ramp: DROPS,
          shapes: ['dot'],
        });
      }
    }
  }
}
