import type { Boat, LockRules } from '@fishly/content';
import { type LockMessage, type LockView, lockPose, type Pose, tubHigh } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

const OUTSIDE = 'islet-overlock';
const LAKE = 'inside-overlock';
/** From this near the lift its lake is sent for, and from this near it is built. */
const SENT_WITHIN = 90;
const BUILT_WITHIN = 40;
/** From this near the tub is drawn. */
const SHOWN_WITHIN = 90;
/** How high over the lake the wheels are that its ropes go over, and the rim of the tub over its water. */
const WHEELS = 3.4;
const RIM = 0.75;
/** How far behind its mouth the middle of the tub is. */
const BEHIND = 9.4;

export interface LockShowOptions {
  rules: LockRules;
  models: ModelLibrary;
  say: (words: string, lasts?: number) => void;
  play: (effect: 'ropes' | 'bell') => void;
  /** The picture goes dark while a boat goes from the tub to the lake or back. */
  darken: () => void;
  boat: (ownerId: string) => { boat: Boat } | undefined;
  /** Draws a boat so many metres down in the water, or with less than none up over it. */
  sink: (ownerId: string, metres: number) => void;
}

/**
 * The lift of the Overlock as the page has it: the tub on its ropes, on the sea and at the
 * brink of the lake, and the boat in it. The room says what it does and since when, and
 * where the boat is; how high it hangs is worked out here (`packages/shared/src/lock.ts`).
 */
export class LockShow {
  readonly group = new THREE.Group();
  private told: { view: LockView; at: number } = { view: { level: 0 }, at: 0 };
  private readonly tubs: { tub: THREE.Object3D; ropes: THREE.Object3D[]; from: number }[] = [];
  private held: string | undefined;
  private wasMoving = false;

  constructor(private readonly options: LockShowOptions) {
    this.group.name = 'overlock';
  }

  hear(message: LockMessage, now: number): void {
    const { say, darken, play, rules } = this.options;
    const { words } = rules;
    switch (message.type) {
      case 'tub': {
        const { type: _, ...view } = message;
        this.told = { view, at: now };
        break;
      }
      case 'taken':
        if (message.way === 'down') darken();
        say(words[message.way], 7);
        break;
      case 'out':
        darken();
        say(message.at === 'lake' ? words.top : words.foot, 7);
        break;
      case 'waits':
        if (message.why === 'comes') play('bell');
        say(words[message.why], 7);
        break;
    }
  }

  clear(): void {
    this.told = { view: { level: 0 }, at: 0 };
    this.letGo();
  }

  /** As the room last told of it, with the time that has gone by since. */
  private view(now: number): LockView {
    const { view, at } = this.told;
    if (!view.ride) return view;
    return { ...view, ride: { ...view.ride, ago: view.ride.ago + Math.max(0, now - at) } };
  }

  /** Whether a player's boat is in the tub, where nobody steers it. */
  holds(ownerId: string | undefined): boolean {
    return ownerId !== undefined && ownerId === this.held;
  }

  /** Where a boat in the tub lies, for its own page, which else would sail it. */
  heldAt(ownerId: string, now: number): Pose | undefined {
    const { ride } = this.view(now);
    if (!ride || ride.kind === 'comes' || ride.owner !== ownerId) return undefined;
    const found = this.options.boat(ownerId);
    return found && lockPose(this.options.rules, found.boat, ride, ride.ago).at;
  }

  wanted(x: number, z: number): { packs: string[]; near: string[] } {
    const { foot, lake } = this.options.rules;
    const away = Math.hypot(foot.x - x, foot.z - z);
    return {
      packs: away < SENT_WITHIN ? [LAKE] : [],
      near: away < BUILT_WITHIN ? [lake] : [],
    };
  }

  private build(): boolean {
    if (this.tubs.length > 0) return true;
    const { models, rules } = this.options;
    if (!models.holds(OUTSIDE)) return false;
    const { tub, top, high } = rules;
    // The same tub twice: over the sea, and where the lake looks out on it.
    for (const { x, z, from } of [
      { x: tub.x, z: tub.z, from: 0 },
      { x: top.x, z: top.z + BEHIND, from: high },
    ]) {
      const body = models.spawn('ol-tub');
      body.position.set(x, 0, z);
      const ropes = [-1, 1].flatMap((side) =>
        [-1, 1].map((end) => {
          const rope = models.spawn('ol-rope');
          rope.position.set(
            x + side * (tub.wide / 2),
            high - from + WHEELS,
            z + end * (tub.long / 2 - 2.1),
          );
          return rope;
        }),
      );
      this.tubs.push({ tub: body, ropes, from });
      this.group.add(body, ...ropes);
    }
    return true;
  }

  private letGo(): void {
    if (this.held !== undefined) this.options.sink(this.held, 0);
    this.held = undefined;
  }

  update(now: number, player: { x: number; z: number }): void {
    const { rules, sink, play } = this.options;
    const view = this.view(now);
    const high = tubHigh(rules, view);
    const { ride } = view;
    const owner = ride && ride.kind !== 'comes' ? ride.owner : undefined;
    if (owner !== this.held) this.letGo();
    if (owner !== undefined && ride && ride.kind !== 'comes') {
      this.held = owner;
      const found = this.options.boat(owner);
      if (found) sink(owner, -lockPose(rules, found.boat, ride, ride.ago).high);
    }
    if (!this.build()) return;
    const isMoving = ride !== undefined && high > 0.05 && high < rules.high - 0.05;
    for (const { tub, ropes, from } of this.tubs) {
      tub.position.y = high - from;
      const isNear =
        Math.hypot(tub.position.x - player.x, tub.position.z - player.z) < SHOWN_WITHIN;
      tub.visible = isNear;
      for (const rope of ropes) {
        rope.visible = isNear;
        rope.scale.y = Math.max(0.1, rope.position.y - tub.position.y - RIM);
      }
      if (isNear && isMoving && !this.wasMoving) play('ropes');
    }
    this.wasMoving = isMoving;
  }
}
