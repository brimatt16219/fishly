import { TRAPS } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { glint } from '../effects/bursts';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { BuoyView } from '../online/Connection';
import { waveHeight } from '../water/waves';

/** Farther away than this none is drawn. */
const DRAWN_WITHIN = 70;
/** Seconds between glints over the player's own that have something in them. */
const GLINT_EVERY = 1.5;
/** Seconds a new one bobs up from under the water. */
const RISE = 0.5;

interface Afloat {
  view: BuoyView;
  object: THREE.Object3D;
  /** Which of the model's versions it is: the trap, and whether its flag is up. */
  version: number;
  since: number;
  nextGlint: number;
  sway: number;
}

export interface BuoysOptions {
  models: ModelLibrary;
  sparks: Sparks;
  /** The height of a pool's water at a spot, or nothing out at sea. */
  poolLevel: (x: number, z: number) => number | undefined;
  /** Whether a boat lies over a spot. It pushes the buoy under. */
  isUnder: (x: number, z: number) => boolean;
  /** The player's id in the room: their own buoys glint. */
  ownId: () => string | undefined;
}

/** The buoys over the traps of everybody here. The flag of one with a fish in it stands up. */
export class Buoys {
  readonly group = new THREE.Group();
  private readonly buoys = new Map<string, Afloat>();
  private seconds = 0;

  constructor(private readonly options: BuoysOptions) {
    this.group.name = 'buoys';
  }

  apply(id: string, view: BuoyView): void {
    const kind = Math.max(
      0,
      TRAPS.kinds.findIndex((one) => one.id === view.kind),
    );
    const version = kind * 2 + (view.has ? 1 : 0);
    const known = this.buoys.get(id);
    if (known?.version === version) {
      known.view = view;
      return;
    }
    known?.object.removeFromParent();
    const object = this.options.models.spawn('trap-buoy', version);
    this.group.add(object);
    this.buoys.set(id, {
      view,
      object,
      version,
      since: known?.since ?? this.seconds,
      nextGlint: 0,
      sway: this.buoys.size * 1.7,
    });
  }

  remove(id: string): void {
    this.buoys.get(id)?.object.removeFromParent();
    this.buoys.delete(id);
  }

  clear(): void {
    for (const id of [...this.buoys.keys()]) this.remove(id);
  }

  update(seconds: number, x: number, z: number): void {
    this.seconds = seconds;
    const own = this.options.ownId();
    for (const [id, buoy] of this.buoys) {
      const { view, object, sway } = buoy;
      object.visible =
        Math.hypot(view.x - x, view.z - z) <= DRAWN_WITHIN && !this.options.isUnder(view.x, view.z);
      if (!object.visible) continue;
      const level = this.options.poolLevel(view.x, view.z) ?? waveHeight(view.x, view.z, seconds);
      const up = Math.min(1, (seconds - buoy.since) / RISE);
      object.position.set(view.x, level - (1 - up) * 0.8, view.z);
      object.rotation.x = Math.sin(seconds * 1.4 + sway) * 0.14;
      object.rotation.z = Math.sin(seconds * 1.1 + sway * 2) * 0.14;
      if (!view.has || own === undefined || !id.startsWith(`${own} `)) continue;
      if (seconds < buoy.nextGlint) continue;
      buoy.nextGlint = seconds + GLINT_EVERY;
      glint(this.options.sparks, view.x, level + 0.95, view.z);
    }
  }
}
