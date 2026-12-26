import type { HandMove } from '@fishly/content';
import { type FishVariant, isSpecial } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { HeldAura, WorldAuras } from '../aura/WorldAuras';
import { type Hold, holdOf } from '../character/holding';
import type { FishModel } from './FishModel';
import { type Moved, movedBy } from './handMoves';
import { auraOf, shineAt } from './variant';
import { wonderOf } from './wonder';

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
/** Nor taller than this. */
const TALLEST = 2.5;
/** The top of the catcher's head: the underside of a deep fish is kept over it. */
const OVER_HEAD = 2.1;

/** How much larger or smaller than life a fish is drawn, so that it is neither lost nor fills the view. */
export function shownScale(model: FishModel, growth: number, smallest: number): number {
  const { y: tall, z: long } = model.size;
  const { tail, arms } = model.design;
  // The body without its tail, however it is curled.
  const body = Math.max(tall, long) / (1 + (arms ? 0 : tail.length));
  return Math.min(LARGEST / long, TALLEST / tall, Math.max(growth, smallest / body));
}

const hung = new THREE.Vector3();
const middle = new THREE.Vector3();

/** Hangs a fish by its mouth from the line, nose up, twisting so that every side shows as it comes in. */
export function hangFrom(model: FishModel, from: THREE.Vector3, seconds: number): void {
  const { root, nose } = model;
  root.rotation.order = 'YXZ';
  root.rotation.set(-Math.PI / 2 + model.rise, seconds * 5, 0);
  model.leanToward(0);
  root.position
    .copy(from)
    .sub(hung.copy(nose).multiplyScalar(root.scale.x).applyEuler(root.rotation));
  root.position.y -= HOOK_GAP;
  model.setSwim(seconds * 28, 0.12);
}

/** How far under the bobber a hanging fish's mouth is. */
const HOOK_GAP = 0.05;

/** Seconds a landed fish is held up, and one that is special. */
const PLAIN_SECONDS = 4;
const SPECIAL_SECONDS = 7;

/** How long a fish is held up for everyone to see: the rarer, the longer. */
export function holdSeconds(fishId: string, variant: FishVariant): number {
  const { held = 0 } = wonderOf(fishId)?.wonder ?? {};
  return Math.max(held, isSpecial(variant) ? SPECIAL_SECONDS : PLAIN_SECONDS);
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
  /** How far the middle of the whole fish, tail and all, is behind and over its body's. */
  private readonly behind: number;
  private readonly over: number;
  /** Its size, and what it does in the hand and since when. */
  private readonly scale: number;
  private readonly hold: Hold | undefined;
  private move: { does: HandMove; since?: number } | undefined;

  constructor(
    readonly model: FishModel,
    private readonly auras: WorldAuras,
    /** The way it is held (`SOCIAL.fishPoses`), if not as fish are. */
    pose?: string,
  ) {
    this.hold = holdOf(pose);
    const { variant, root, size, centre } = model;
    // It is held facing right, so its right side is the one that is seen.
    model.leanToward(-1);
    root.scale.setScalar(shownScale(model, HELD_GROWTH, SMALLEST_HELD));
    this.scale = root.scale.x;
    root.rotation.order = 'YXZ';
    this.behind = -centre.z * root.scale.x;
    this.over = centre.y * root.scale.x;
    const over = Math.max(SHOWN_HEIGHT, OVER_HEAD + (size.y / 2) * root.scale.x);
    this.height = this.hold?.height ?? over + (this.hold?.over ?? 0);
    const aura = auraOf(variant, wonderOf(model.design.id)?.wonder);
    this.aura = aura && auras.add(aura, model.sideView(), root.scale.x);
  }

  /** It does something in the hand, from the next frame on. */
  does(move: HandMove): void {
    this.move = { does: move };
  }

  /** `right` is the way to the right of the screen, along the ground; `faces`, the way its catcher does. */
  update(feet: THREE.Vector3, right: THREE.Vector3, seconds: number, faces = 0): void {
    const { root } = this.model;
    root.position.copy(feet);
    const { ahead, rocks, dips } = this.hold ?? { ahead: 0, rocks: 0.25, dips: 0 };
    root.position.y += this.height + Math.sin(seconds * 2.4) * dips;
    root.position.x += Math.sin(faces) * ahead;
    root.position.z += Math.cos(faces) * ahead;
    this.aura?.at.copy(root.position);
    root.position.addScaledVector(right, this.behind);
    root.position.y -= this.over;
    const facing = Math.atan2(right.x, right.z) + Math.sin(seconds * 2) * rocks;
    root.rotation.set(0, facing, 0);
    if (this.move) {
      this.move.since ??= seconds;
      this.turnAbout(movedBy(this.move.does, seconds - this.move.since), facing);
    }
    this.model.setSwim(seconds * 6, 0.05);
    this.model.setShine(shineAt(seconds));
    this.aura?.feet.copy(feet);
  }

  /** Turns and swells it round its own middle, which stays where it is. */
  private turnAbout({ turn, roll, tilt, up, swell }: Moved, facing: number): void {
    const { root, centre } = this.model;
    middle.copy(centre).multiplyScalar(this.scale).applyEuler(root.rotation).add(root.position);
    root.scale.set(this.scale * swell, this.scale * swell, this.scale);
    root.rotation.set(tilt, facing + turn, roll);
    root.position.copy(centre).multiply(root.scale).applyEuler(root.rotation).negate().add(middle);
    root.position.y += up;
  }

  dispose(): void {
    this.auras.remove(this.aura);
    this.model.root.removeFromParent();
    this.model.dispose();
  }
}
