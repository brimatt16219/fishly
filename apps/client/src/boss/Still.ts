import { float, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { levelOf, poolOfLight, Rings } from '../hunts/glow';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { lay, overlay } from '../render/light';

export const STILL_PACK = 'still-on-line';

/** Metres from one joint of its back to the next, and how many lengths there are before the tail. */
const JOINT = 2.6;
const LENGTHS = 4;
/** From the joint of its head to its lips. */
export const NOSE = 3.9;
/** How much larger its shade is as it comes up, from the deepest mark to the first. */
const FAR = 0.34;

const ease = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

export interface StillSight {
  /** The joint of its head, and which way it looks. */
  x: number;
  y: number;
  z: number;
  heading: number;
  /** How it lies: how much its back bends to one side, and how far it swings. */
  bends: number;
  swings: number;
  /** Its head is up, 0 to 1. */
  looks: number;
  /** Its body is here; under that it is a shade in the water, `deep` from 0 to 1. */
  isUp: boolean;
  deep: number;
  /** The water over it. */
  level: number;
}

/**
 * The One Still on the Line: while it is far down a shade with a row of lamps, larger with
 * every mark that it comes up, and at last a fish as long as a lane that lies in the pool.
 */
export class Still {
  readonly group = new THREE.Group();
  /** What lies on the water, and is not to be seen in its mirror. */
  readonly light = new THREE.Group();
  /** Its lip, in the sea. */
  readonly lip = new THREE.Vector3();
  private readonly head = new THREE.Group();
  private readonly joints: THREE.Group[] = [];
  private readonly fins: { fin: THREE.Group; side: number }[] = [];
  private readonly shades: THREE.Mesh[] = [];
  private readonly dark = levelOf(0);
  private readonly shine = levelOf(0);
  private readonly rings = new Rings(PALETTE.pillowWhite, {
    every: 2.6,
    speed: 1.4,
    reach: 7,
    thick: 0.13,
  });
  private isBuilt = false;
  private shown = 1;

  constructor(private readonly models: ModelLibrary) {
    this.group.name = 'still-on-line';
    const material = overlay();
    const { r, g, b } = new THREE.Color(PALETTE.deepInk);
    lay(material, vec3(r, g, b), float(this.dark as unknown as THREE.Node<'float'>));
    // A head, five rounds of a back and a fan, flat on the water.
    for (const [ahead, wide, long] of [
      [2.2, 1.9, 2],
      [-0.4, 2.2, 2],
      [-3, 1.9, 2],
      [-5.6, 1.5, 1.9],
      [-8.2, 1, 1.9],
      [-11.2, 2, 1.5],
    ] as const) {
      const round = new THREE.CircleGeometry(1, 12);
      round.rotateX(-Math.PI / 2);
      round.scale(wide, 1, long);
      const mesh = new THREE.Mesh(round, material);
      mesh.userData.ahead = ahead;
      mesh.renderOrder = 1;
      this.shades.push(mesh);
      this.light.add(mesh);
    }
    const { geometry, material: lamp } = poolOfLight(PALETTE.spongeGlow, 0.75, this.shine);
    for (let i = 0; i < 6; i++) {
      const dot = new THREE.Mesh(geometry, lamp);
      dot.userData.ahead = 1.2 - Math.floor(i / 2) * 3.4;
      dot.userData.side = i % 2 ? 1 : -1;
      dot.renderOrder = 2;
      this.shades.push(dot);
      this.light.add(dot);
    }
    this.light.add(this.rings.mesh);
    this.hide();
  }

  hide(): void {
    this.group.visible = false;
    this.light.visible = false;
    this.shown = 1;
  }

  private build(): boolean {
    if (this.isBuilt) return true;
    const { models } = this;
    models.fetch(STILL_PACK);
    if (!models.holds(STILL_PACK)) return false;
    this.isBuilt = true;
    this.head.add(models.spawn('still-head'));
    this.group.add(this.head);
    for (let i = 0; i < LENGTHS; i++) {
      const joint = models.spawn('still-length', i);
      this.joints.push(joint);
      this.group.add(joint);
      if (i > 0) continue;
      for (const side of [1, -1]) {
        const fin = models.spawn('still-fin');
        fin.position.set(side * 1.7, -0.3, -0.6);
        fin.scale.x = side;
        joint.add(fin);
        this.fins.push({ fin, side });
      }
    }
    const tail = models.spawn('still-tail');
    this.joints.push(tail);
    this.group.add(tail);
    return true;
  }

  update(sight: StillSight, now: number, delta: number): void {
    this.light.visible = true;
    const { x, y, z, heading, bends, swings, looks, isUp, deep, level } = sight;
    this.shown += (deep - this.shown) * Math.min(1, delta * 0.7);
    this.group.visible = isUp && this.build();
    this.lies(sight, now);
    this.rings.mesh.position.set(x, level + 0.05, z);
    this.rings.since.value = now % 200;
    this.rings.level.value = isUp ? 0.5 : 0.7 * (1 - this.shown);
    this.lip.set(x, isUp ? y + 0.3 : level, z);
    if (!isUp) return;

    this.head.position.set(x, y, z);
    this.head.rotation.set(-looks * 0.42, heading, 0, 'YXZ');
    this.lip.set(
      x + Math.sin(heading) * NOSE,
      y + 0.2 + looks * NOSE * 0.42,
      z + Math.cos(heading) * NOSE,
    );
    // Each length hangs on the end of the one before it, and turns a little more.
    let [atX, atZ, turned] = [x, z, heading];
    this.joints.forEach((joint, i) => {
      turned += bends + Math.sin(now * 1.1 - i * 0.9) * swings * (0.4 + i * 0.25);
      joint.position.set(atX, y - i * 0.05 - looks * 0.1 * i, atZ);
      joint.rotation.set(0, turned, 0);
      atX -= Math.sin(turned) * JOINT;
      atZ -= Math.cos(turned) * JOINT;
    });
    for (const { fin, side } of this.fins) {
      fin.rotation.set(0, 0, side * (Math.sin(now * 1.3) * 0.16 - 0.08));
    }
  }

  /** Its shade on the water, and its lamps through it. */
  private lies({ x, z, heading, bends, isUp, level }: StillSight, now: number): void {
    const near = 1 - this.shown;
    const size = isUp ? 1.08 : FAR + (0.95 - FAR) * near;
    this.dark.value = isUp ? 0.4 : 0.2 + Math.round(near * 4) * 0.07;
    this.shine.value = isUp ? 0 : 0.35 + Math.round(near * 4) * 0.12;
    for (const mesh of this.shades) {
      const { ahead, side = 0 } = mesh.userData as { ahead: number; side?: number };
      // Along the bend of its back.
      const back = Math.max(0, 1.5 - ahead) / JOINT;
      const turned = heading + bends * back * 0.7 + Math.sin(now * 1.1 - back) * 0.06;
      const [sin, cos] = [Math.sin(turned), Math.cos(turned)];
      mesh.position.set(
        x + (sin * ahead + cos * side * 1.2) * size,
        level + (side ? 0.045 : 0.03),
        z + (cos * ahead - sin * side * 1.2) * size,
      );
      mesh.rotation.y = turned;
      mesh.scale.setScalar(side ? 0.7 + 0.5 * near : size);
    }
  }
}

/** A finger comes down out of the dark, stays for a moment, and goes up again: how high its tip is. */
export function fingerAt(left: number): number | undefined {
  if (left > 0.5 || left < -1.1) return undefined;
  if (left > 0) return left * left * 26;
  return ease((-left - 0.35) / 0.75) * 9;
}
