import { BOBBERS } from '@fishly/content';
import type * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

/** One bobber ready to put on a line. */
export interface BobberModel {
  object: THREE.Object3D;
  /** How far above the water its top is, in metres: where the line is tied. */
  top: number;
  spouts: boolean;
}

/** Bobbers that blow a little water up now and then. For looks only. */
const SPOUTING: ReadonlySet<string> = new Set(['little-whale']);

/** The bobbers players fish with, each a Blender model named `bobber-<id>`. */
export class Bobbers {
  constructor(private readonly models: ModelLibrary) {}

  /** A bobber by its id. An id this page does not know, as from a newer server, gives the first. */
  make(id: string): BobberModel {
    const known = BOBBERS.find((bobber) => bobber.id === id) ?? BOBBERS[0];
    if (!known) throw new Error('The game data has no bobbers');
    const name = `bobber-${known.id}`;
    const object = this.models.spawn(name);
    // Too small for a shadow worth its cost.
    object.traverse((child) => {
      child.castShadow = false;
    });
    return {
      object,
      spouts: SPOUTING.has(known.id),
      top: this.models.entry(name).variants[0]?.max[1] ?? 0,
    };
  }
}
