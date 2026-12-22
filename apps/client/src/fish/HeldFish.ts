import { type FishVariant, isSpecial } from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import type { HeldAura, WorldAuras } from '../aura/WorldAuras';
import type { FishModel } from './FishModel';
import { auraOf, shineAt } from './variant';

/** How high over a player's feet a fish is held up. */
const SHOWN_HEIGHT = 2.6;
/**
 * A fish held up is drawn at least this long, and larger than on the line: from
 * the camera's height a real-sized fish over a head is a few pixels.
 */
const SMALLEST_HELD = 1.4;
const HELD_GROWTH = 1.6;

/** Seconds a landed fish is held up, and one that is special. */
const PLAIN_SECONDS = 4;
const SPECIAL_SECONDS = 7;

/** How long a fish is held up for everyone to see. */
export function holdSeconds(variant: FishVariant): number {
  return isSpecial(variant) ? SPECIAL_SECONDS : PLAIN_SECONDS;
}

/**
 * A landed fish held up over its catcher's head, side on to the camera and
 * swaying a little, inside its aura if it is special. The same for the
 * player's own fish and everyone else's. Takes the model over and disposes
 * of it at the end.
 */
export class HeldFish {
  private readonly aura: HeldAura | undefined;

  constructor(
    readonly model: FishModel,
    private readonly auras: WorldAuras,
  ) {
    const { design, variant, root } = model;
    root.scale.setScalar(Math.max(HELD_GROWTH, SMALLEST_HELD / design.length));
    const aura = auraOf(design.id, variant);
    this.aura = aura && auras.add(aura, design, root.scale.x);
  }

  /** `right` is the way to the right of the screen, along the ground. */
  update(feet: THREE.Vector3, right: THREE.Vector3, seconds: number): void {
    const { root } = this.model;
    root.position.copy(feet);
    root.position.y += SHOWN_HEIGHT;
    root.rotation.set(0, Math.atan2(right.x, right.z) + Math.sin(seconds * 2) * 0.25, 0);
    this.model.setSwim(seconds * 6, 0.05);
    this.model.setShine(shineAt(seconds));
    this.aura?.at.copy(root.position);
    this.aura?.feet.copy(feet);
  }

  dispose(): void {
    this.auras.remove(this.aura);
    this.model.root.removeFromParent();
    this.model.dispose();
  }
}
