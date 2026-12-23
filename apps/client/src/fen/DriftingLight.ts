import { length, positionLocal, sin, step, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import { glows } from '../render/glow';
import { SEEN_FAR } from '../view/seen';

/** How far out it is lit on the water: as far as the room has fish bite sooner, in metres. */
const REACH = 2.5;
/** Farther from the player than this it is out of every picture. */
const SEEN_WITHIN = SEEN_FAR;
/** Seconds it takes to come up, and to go out. */
const FADES = 1.6;
/** The light itself, a little over the water, and how far it bobs. */
const HANGS = 0.75;
const BOBS = 0.1;
/** Seconds from one mote to the next. */
const MOTE_EVERY = 0.35;

const RAMP = [0xffffff, 0xcfe8ff, 0xa8d8ff, 0x5f8ad0].map((color) => new THREE.Color(color));

interface Light {
  x: number;
  z: number;
  group: THREE.Group;
  /** How much of it is there, from 0 to 1. */
  there: { value: number };
  going: boolean;
  wisp: THREE.Mesh;
  nextMote: number;
}

/**
 * The light that drifts about Mistmere Fen: a small pale flame just over the
 * water, and a round of light under it, where fish bite sooner. The room says
 * where it lies. It comes up and goes out by a pattern of whole pixels.
 */
export class DriftingLight {
  readonly group = new THREE.Group();
  private readonly lights = new Map<string, Light>();
  private readonly seconds = uniform(0);

  constructor(private readonly sparks: Sparks) {
    this.group.name = 'drifting light';
  }

  apply(id: string, { x, z }: { x: number; z: number }): void {
    if (this.lights.has(id)) return;
    const there = uniform(0);
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.visible = false;

    // On the water: a bright middle, a paler round and an edge that breathes, each a flat step.
    const pool = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    const away = length(positionLocal.xz);
    const edge = sin(this.seconds.mul(1.6))
      .mul(0.12)
      .add(REACH - 0.14);
    const within = (reach: number): THREE.Node<'float'> => step(away, reach);
    const strength = within(0.55)
      .mul(0.45)
      .add(within(1.35).mul(0.2))
      .add(step(away, edge).mul(0.14))
      .add(step(edge.sub(0.13), away).mul(step(away, edge)).mul(0.5));
    pool.colorNode = vec3(0.62, 0.84, 1);
    pool.maskNode = strength.mul(there).greaterThan(bayerThreshold());
    glows(pool, vec3(0.3, 0.44, 0.62));
    const disc = new THREE.PlaneGeometry(REACH * 2, REACH * 2);
    disc.rotateX(-Math.PI / 2);
    const lit = new THREE.Mesh(disc, pool);
    lit.position.y = 0.14;
    lit.renderOrder = 2;

    // Counted as see-through, as sparks are, so that it is drawn after the sea and not under it.
    const flame = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    flame.fog = false;
    flame.colorNode = vec3(0.9, 0.97, 1);
    flame.maskNode = there.greaterThan(bayerThreshold());
    glows(flame, vec3(0.55, 0.75, 1));
    const wisp = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), flame);
    wisp.scale.y = 1.6;
    wisp.renderOrder = 3;
    group.add(lit, wisp);
    this.group.add(group);
    this.lights.set(id, { x, z, group, there, going: false, wisp, nextMote: 0 });
  }

  /** It goes out, over a moment. */
  remove(id: string): void {
    const light = this.lights.get(id);
    if (light) light.going = true;
  }

  clear(): void {
    for (const id of [...this.lights.keys()]) this.drop(id);
  }

  update(delta: number, seconds: number, x: number, z: number): void {
    this.seconds.value = seconds;
    for (const [id, light] of this.lights) {
      const { group, there, going, wisp } = light;
      there.value = Math.min(1, Math.max(0, there.value + (going ? -delta : delta) / FADES));
      if (going && there.value === 0) {
        this.drop(id);
        continue;
      }
      group.visible = Math.hypot(light.x - x, light.z - z) < SEEN_WITHIN;
      if (!group.visible) continue;
      wisp.position.y = HANGS + Math.sin(seconds * 1.6) * BOBS;
      wisp.rotation.y = seconds * 0.9;
      if (going || seconds < light.nextMote) continue;
      light.nextMote = seconds + MOTE_EVERY;
      if (Math.random() > this.sparks.share) continue;
      const angle = Math.random() * Math.PI * 2;
      const out = Math.sqrt(Math.random()) * REACH * 0.8;
      this.sparks.add({
        x: light.x + Math.cos(angle) * out,
        y: 0.15,
        z: light.z + Math.sin(angle) * out,
        vy: 0.35 + Math.random() * 0.3,
        life: 16 * SPARK_STEP + Math.random(),
        ramp: RAMP,
        shapes: ['plus', 'dot'],
      });
    }
  }

  private drop(id: string): void {
    const light = this.lights.get(id);
    if (!light) return;
    light.group.removeFromParent();
    light.group.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      part.geometry.dispose();
      part.material.dispose();
    });
    this.lights.delete(id);
  }
}
