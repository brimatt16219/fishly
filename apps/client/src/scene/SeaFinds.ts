import type { Find } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { chestBurst, findBurst, glint } from '../effects/bursts';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { waveHeight } from '../water/waves';

/**
 * What this player alone finds at sea: crates and bottles riding the waves,
 * the mark where their map says to dig, and the chest that comes up there.
 * The room decides all of it; this draws what it says.
 */

/** Seconds between glints on something afloat, so that it is noticed. */
const GLINT_EVERY = 1.7;
/** A chest rises out of the sand, opens, and is gone: seconds from its start. */
const RISEN = 0.6;
const OPENS = 0.85;
const OPENED = 1.15;
const SINKS = 8;
const GONE = 8.8;
/** How deep it lies, and how far its lid goes back, in radians. */
const BURIED = 0.95;
const LID_BACK = (100 * Math.PI) / 180;
/** Where the lid is hinged: the back of the chest's top. As tools/models/flotsam.py builds it. */
const HINGE = { y: 0.5, z: -0.4 };
/** The mark's ground is felt for only once its islet is this near and built. */
const MARK_NEAR = 60;

export interface SeaFindsOptions {
  models: ModelLibrary;
  sparks: Sparks;
  ripple: (x: number, z: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  groundAt: (x: number, z: number) => number | undefined;
  /** The chest's lid is up. */
  opened: () => void;
}

interface Afloat {
  find: Find;
  object: THREE.Object3D;
  nextGlint: number;
}

export class SeaFinds {
  readonly group = new THREE.Group();
  private readonly afloat = new Map<number, Afloat>();
  private readonly mark: THREE.Object3D;
  private marked: { x: number; z: number } | undefined;
  private chest:
    | { root: THREE.Group; lid: THREE.Object3D; ground: number; since: number; open: boolean }
    | undefined;

  constructor(private readonly options: SeaFindsOptions) {
    this.group.name = 'sea finds';
    this.mark = options.models.spawn('dig-mark');
    this.mark.visible = false;
    this.group.add(this.mark);
  }

  /** What floats for this player now. */
  set(finds: readonly Find[]): void {
    for (const [id, { object }] of this.afloat) {
      if (finds.some((find) => find.id === id)) continue;
      object.removeFromParent();
      this.afloat.delete(id);
    }
    for (const find of finds) {
      if (this.afloat.has(find.id)) continue;
      const object = this.options.models.spawn(`flotsam-${find.kind}`);
      object.rotation.y = find.id * 2.4;
      this.group.add(object);
      this.afloat.set(find.id, { find, object, nextGlint: 0 });
    }
  }

  /** Where the player's map says to dig, or nowhere. */
  setMap(spot: { x: number; z: number } | undefined): void {
    this.marked = spot;
    this.mark.visible = false;
  }

  clear(): void {
    this.set([]);
    this.setMap(undefined);
    this.chest?.root.removeFromParent();
    this.chest = undefined;
  }

  /** Something was hauled in from the water at a spot. */
  taken(x: number, z: number): void {
    this.options.splash(x, z, 12, 1.2);
    this.options.ripple(x, z);
    findBurst(this.options.sparks, x, 0.4, z);
  }

  /** A chest comes up at a spot, its front to the camera. */
  dugUp(x: number, z: number, facing: number): void {
    this.chest?.root.removeFromParent();
    const { models, groundAt } = this.options;
    const root = new THREE.Group();
    const lid = models.spawn('chest-lid');
    lid.position.set(0, HINGE.y, HINGE.z);
    root.add(models.spawn('chest'), lid);
    const ground = groundAt(x, z) ?? 0.5;
    root.position.set(x, ground - BURIED, z);
    root.rotation.y = facing;
    this.group.add(root);
    this.chest = { root, lid, ground, since: Number.NaN, open: false };
  }

  update(seconds: number, x: number, z: number): void {
    for (const one of this.afloat.values()) {
      const { find, object } = one;
      const height = waveHeight(find.x, find.z, seconds);
      object.position.set(find.x, height, find.z);
      // It rocks as the waves pass under it.
      object.rotation.x = Math.sin(seconds * 1.3 + find.id) * 0.12;
      object.rotation.z = Math.sin(seconds * 0.9 + find.id * 2) * 0.12;
      if (seconds < one.nextGlint) continue;
      one.nextGlint = seconds + GLINT_EVERY;
      glint(this.options.sparks, find.x, height + 0.8, find.z);
    }
    this.showMark(x, z);
    this.showChest(seconds);
  }

  private showMark(x: number, z: number): void {
    const spot = this.marked;
    if (!spot || this.mark.visible) return;
    if (Math.hypot(spot.x - x, spot.z - z) > MARK_NEAR) return;
    // Its islet is built as a boat nears: until then there is no ground to lie on.
    const ground = this.options.groundAt(spot.x, spot.z);
    if (ground === undefined) return;
    this.mark.position.set(spot.x, ground, spot.z);
    this.mark.visible = true;
  }

  private showChest(seconds: number): void {
    const { chest } = this;
    if (!chest) return;
    if (Number.isNaN(chest.since)) chest.since = seconds;
    const age = seconds - chest.since;
    const up = Math.min(1, age / RISEN) - Math.max(0, (age - SINKS) / (GONE - SINKS));
    const { root, lid, ground } = chest;
    root.position.y = ground - BURIED * (1 - up);
    // It shakes itself free of the sand.
    root.rotation.z = age < RISEN ? Math.sin(age * 40) * 0.05 : 0;
    const wide = Math.max(0, Math.min(1, (age - OPENS) / (OPENED - OPENS)));
    lid.rotation.x = -LID_BACK * wide;
    if (!chest.open && age >= OPENS) {
      chest.open = true;
      chestBurst(this.options.sparks, root.position.x, ground + 0.6, root.position.z);
      this.options.opened();
    }
    if (age < GONE) return;
    root.removeFromParent();
    this.chest = undefined;
  }
}
