import { SEA_ANIMALS } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { FishModel } from '../fish/FishModel';

/** Seconds that it takes to come up, and to go down again. */
const RISES = 0.7;
const DIVES = 1.3;
/** How far under it is before it is out of sight, in its own lengths. */
const DEEP = 0.9;
/** How much of its height is over the water while it looks about, and a bird that floats. */
const OUT = 0.62;
const FLOATS = 0.74;
/** Nose up by so much while it looks at whoever fishes, in radians. */
const LOOKS_UP = 0.5;
/** Drawn so much larger than life, for a camera as high up as a mast. */
const GROWN = 1.35;

export interface LetGoWorld {
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
}

interface Up {
  model: FishModel;
  at: THREE.Vector3;
  /** The way to whoever caught it, in radians. */
  toward: number;
  age: number;
  ripples: number;
  dives: boolean;
  upright: boolean;
}

/**
 * An animal of the sea that had hold of a float: it comes up beside it, looks at whoever
 * fishes there, and swims off. It never hangs from a line and is never held.
 */
export class LetGo {
  readonly group = new THREE.Group();
  private readonly all: Up[] = [];

  constructor(private readonly world: LetGoWorld) {
    this.group.name = 'let-go';
  }

  get count(): number {
    return this.all.length;
  }

  /** Takes the model over. `at`: the float, on the water. */
  show(model: FishModel, at: THREE.Vector3, person: THREE.Vector3): void {
    const { root } = model;
    root.rotation.order = 'YXZ';
    root.scale.multiplyScalar(GROWN);
    this.group.add(root);
    const toward = Math.atan2(person.x - at.x, person.z - at.z);
    const upright = model.design.spine !== undefined;
    this.all.push({ model, at: at.clone(), toward, age: 0, ripples: 0, dives: false, upright });
    this.place(this.all.at(-1) as Up, 0);
    this.world.splash(at.x, at.z, 18, 1.4);
  }

  update(delta: number, seconds: number): void {
    for (const one of [...this.all]) {
      one.age += delta;
      if (one.age >= SEA_ANIMALS.looks) {
        this.group.remove(one.model.root);
        one.model.dispose();
        this.all.splice(this.all.indexOf(one), 1);
        continue;
      }
      if (Math.floor(one.age / 0.8) > one.ripples) {
        one.ripples++;
        this.world.ripple(one.at.x, one.at.z);
      }
      if (!one.dives && one.age > SEA_ANIMALS.looks - DIVES * 0.75) {
        one.dives = true;
        this.world.splash(one.at.x, one.at.z, 14, 1.2);
      }
      this.place(one, seconds);
    }
  }

  private place({ model, at, toward, age, upright }: Up, seconds: number): void {
    const { root, size, centre } = model;
    const scale = root.scale.y;
    const tall = size.y * scale;
    const long = Math.max(size.z, size.y) * scale;
    const up = ease(age / RISES);
    const away = ease((age - (SEA_ANIMALS.looks - DIVES)) / DIVES);
    // It turns its back only to go.
    const turned = toward + away * 2.4 + Math.sin(seconds * 1.1) * 0.12;
    const bob = Math.sin(seconds * 2.3) * 0.05;
    const over = upright ? FLOATS : OUT;
    const rest = at.y + 0.1 - centre.y * scale - tall * (0.5 - over) + bob;
    root.position.set(
      at.x + Math.sin(turned) * away * long * 0.6,
      rest - (1 - up) * long * DEEP - away * long * DEEP,
      at.z + Math.cos(turned) * away * long * 0.6,
    );
    const tips = upright ? away * 1.2 : -LOOKS_UP * up * (1 - away) + away * 0.9;
    root.rotation.set(tips, turned, 0);
    model.setSwim(seconds * (away > 0 ? 9 : 3), away > 0 ? 0.08 : 0.03);
  }
}

const ease = (u: number): number => {
  const at = Math.min(1, Math.max(0, u));
  return at * at * (3 - 2 * at);
};
