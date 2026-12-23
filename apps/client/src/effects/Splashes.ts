import * as THREE from 'three/webgpu';
import { ToonMaterial } from '../render/toon';
import { createRandom } from '../util/random';
import { isLava, poolLevel } from '../water/level';
import { waveHeight } from '../water/waves';

/** The most droplets in the air at once. Older ones are reused first. */
const MAX_DROPLETS = 96;
/** A droplet is just over one game pixel across, so it never drops out of the picture. */
const DROPLET_SIZE = 0.09;
const GRAVITY = 9;
const LONGEST_LIFE = 1.2;
/**
 * Droplets are lit, so they dim at night, but drawn brighter than white
 * because the outline pass darkens anything this small.
 */
const BRIGHTNESS = 1.7;
/** Lava comes up in fewer and heavier drops, orange and yellow by turns. */
const LAVA = { share: 0.5, power: 0.55 } as const;
const DROPS = {
  water: [new THREE.Color(1, 1, 1)],
  lava: [new THREE.Color(1.5, 0.62, 0.12), new THREE.Color(1.6, 1.1, 0.25)],
} as const;

interface Droplet {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  age: number;
  alive: boolean;
  /** The surface of the pool it was thrown from, if not the sea. */
  level: number | undefined;
}

/**
 * Droplets thrown up when something hits or leaves the water. Only a picture:
 * nothing in the game depends on where a droplet goes.
 */
export class Splashes {
  readonly mesh: THREE.InstancedMesh;
  /** The share of droplets each splash throws, from 0 to 1. Lower quality throws fewer. */
  share = 1;
  /** Says whether something else shows a splash there: over a cloud no droplets fly. */
  instead: ((x: number, z: number, count: number) => boolean) | undefined;

  private readonly droplets: Droplet[] = Array.from({ length: MAX_DROPLETS }, () => ({
    position: new THREE.Vector3(),
    velocity: new THREE.Vector3(),
    age: 0,
    alive: false,
    level: undefined,
  }));
  private readonly random = createRandom(4321);
  private readonly matrix = new THREE.Matrix4();
  private readonly hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  private next = 0;
  private flying = 0;

  constructor() {
    const material = new ToonMaterial();
    material.color.setRGB(BRIGHTNESS, BRIGHTNESS, BRIGHTNESS);
    this.mesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(DROPLET_SIZE, DROPLET_SIZE, DROPLET_SIZE),
      material,
      MAX_DROPLETS,
    );
    this.mesh.frustumCulled = false;
    for (let i = 0; i < MAX_DROPLETS; i++) {
      this.mesh.setMatrixAt(i, this.hidden);
      this.mesh.setColorAt(i, DROPS.water[0]);
    }
  }

  /**
   * Throws droplets up and outward from a point on the water.
   * `power` of 1 is a bobber landing; a fish breaking the surface is more.
   */
  burst(x: number, z: number, count: number, strength = 1): void {
    if (this.instead?.(x, z, count)) return;
    let power = strength;
    const level = poolLevel(x, z);
    const molten = level !== undefined && isLava(x, z);
    const colours = molten ? DROPS.lava : DROPS.water;
    const droplets = Math.max(1, Math.round(count * this.share * (molten ? LAVA.share : 1)));
    if (molten) power *= LAVA.power;
    for (let i = 0; i < droplets; i++) {
      const droplet = this.droplets[this.next];
      this.mesh.setColorAt(this.next, colours[i % colours.length] ?? colours[0]);
      this.next = (this.next + 1) % MAX_DROPLETS;
      if (!droplet) continue;
      const angle = this.random() * Math.PI * 2;
      const out = (0.5 + this.random() * 1.1) * power;
      droplet.position.set(x, (level ?? 0) + 0.05, z);
      droplet.level = level;
      droplet.velocity.set(
        Math.cos(angle) * out,
        (2.2 + this.random() * 1.8) * Math.sqrt(power),
        Math.sin(angle) * out,
      );
      droplet.age = 0;
      if (!droplet.alive) this.flying++;
      droplet.alive = true;
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  /** Call every frame with the game clock. */
  update(deltaSeconds: number, seconds: number): void {
    if (this.flying === 0) return;
    for (let i = 0; i < MAX_DROPLETS; i++) {
      const droplet = this.droplets[i];
      if (!droplet?.alive) continue;
      droplet.age += deltaSeconds;
      droplet.velocity.y -= GRAVITY * deltaSeconds;
      droplet.position.addScaledVector(droplet.velocity, deltaSeconds);
      const { x, y, z } = droplet.position;
      // Gone once it falls back into the sea, or the pool it was thrown from.
      const landed = droplet.velocity.y < 0 && y < (droplet.level ?? waveHeight(x, z, seconds));
      if (landed || droplet.age > LONGEST_LIFE) {
        droplet.alive = false;
        this.flying--;
        this.mesh.setMatrixAt(i, this.hidden);
      } else {
        this.mesh.setMatrixAt(i, this.matrix.makeTranslation(x, y, z));
      }
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
