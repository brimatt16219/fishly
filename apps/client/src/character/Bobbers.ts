import { BOBBERS } from '@fishly/content';
import type * as THREE from 'three/webgpu';
import { inColors } from '../guild/crestThings';
import type { ModelLibrary } from '../models/ModelLibrary';
import { blownGlass, blownModel } from './blownGlass';

/** One bobber ready to put on a line. */
export interface BobberModel {
  object: THREE.Object3D;
  /** How it looks from a bite until the line is in, for one that changes. */
  awake?: THREE.Object3D;
  /** How far above the water its top is, in metres: where the line is tied. */
  top: number;
  spouts: boolean;
}

/** Bobbers that blow a little water up now and then. For looks only. */
const SPOUTING: ReadonlySet<string> = new Set(['little-whale']);

/** The bobbers players fish with, each a Blender model named `bobber-<id>`. */
export class Bobbers {
  constructor(private readonly models: ModelLibrary) {}

  /**
   * A bobber by its id. An id this page does not know, as from a newer server,
   * gives the first. One of a guild's wears the colours of a `crest`.
   */
  make(id: string, crest = ''): BobberModel {
    const known = BOBBERS.find((bobber) => bobber.id === id) ?? BOBBERS[0];
    if (!known) throw new Error('The game data has no bobbers');
    const { blown } = known;
    const name = blown ? blownModel(blown) : `bobber-${known.id}`;
    const { variants } = this.models.entry(name);
    const make = (variant: number): THREE.Object3D => {
      const object = blown
        ? blownGlass(this.models, blown, variant)
        : known.earn?.by === 'guild'
          ? inColors(this.models, name, crest)
          : this.models.spawn(name, variant);
      // Too small for a shadow worth its cost.
      object.traverse((child) => {
        child.castShadow = false;
      });
      return object;
    };
    return {
      object: make(0),
      // A second version of a bobber's model is how it looks at a bite.
      ...(variants.length > 1 && { awake: make(1) }),
      spouts: SPOUTING.has(known.id),
      top: variants[0]?.max[1] ?? 0,
    };
  }
}
