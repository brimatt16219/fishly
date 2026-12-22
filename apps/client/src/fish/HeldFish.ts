import { type FishVariant, isSpecial } from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import type { HeldAura, WorldAuras } from '../aura/WorldAuras';
import type { FishDesign } from './design';
import type { FishModel } from './FishModel';
import { bodySection } from './shape';
import { auraOf, shineAt } from './variant';

/** How high over a player's feet a fish is held up. */
const SHOWN_HEIGHT = 2.6;
/**
 * A fish held up is drawn at least this long, and larger than on the line: from
 * the camera's height a real-sized fish over a head is a few pixels.
 */
const SMALLEST_HELD = 1.4;
const HELD_GROWTH = 1.6;
/** However big it really is, it is drawn no longer than this, tail and all, so that its aura fits its picture. */
const LARGEST = 3.75;
/** The top of the catcher's head: the underside of a deep fish is kept over it. */
const OVER_HEAD = 2.1;

/** How much larger or smaller than life a fish is drawn, so that it is neither lost nor fills the view. */
export function shownScale(design: FishDesign, growth: number, smallest: number): number {
  const whole = design.length * (1 + design.tail.length);
  return Math.min(LARGEST / whole, Math.max(growth, smallest / design.length));
}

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
  /** How far its middle is over its catcher's feet. */
  private readonly height: number;
  /** Its body's middle is this far ahead of the middle of the whole fish, tail and all. */
  private readonly ahead: number;

  constructor(
    readonly model: FishModel,
    private readonly auras: WorldAuras,
  ) {
    const { design, variant, root } = model;
    root.scale.setScalar(shownScale(design, HELD_GROWTH, SMALLEST_HELD));
    const deepest = Math.max(...[0.2, 0.35, 0.5].map((t) => bodySection(design, t).bottom));
    this.height = Math.max(SHOWN_HEIGHT, OVER_HEAD + deepest * root.scale.x);
    this.ahead = (design.length * design.tail.length * root.scale.x) / 2;
    const aura = auraOf(variant);
    this.aura = aura && auras.add(aura, design, root.scale.x);
  }

  /** `right` is the way to the right of the screen, along the ground. */
  update(feet: THREE.Vector3, right: THREE.Vector3, seconds: number): void {
    const { root } = this.model;
    root.position.copy(feet);
    root.position.y += this.height;
    this.aura?.at.copy(root.position);
    root.position.addScaledVector(right, this.ahead);
    root.rotation.set(0, Math.atan2(right.x, right.z) + Math.sin(seconds * 2) * 0.25, 0);
    this.model.setSwim(seconds * 6, 0.05);
    this.model.setShine(shineAt(seconds));
    this.aura?.feet.copy(feet);
  }

  dispose(): void {
    this.auras.remove(this.aura);
    this.model.root.removeFromParent();
    this.model.dispose();
  }
}
