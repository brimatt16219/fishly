import type * as THREE from 'three/webgpu';
import type { Seen, Sight } from './hidden';

/** How much of something covers what is behind it, step by step as it fades. It comes back the other way. */
const STEPS = [0.75, 0.5, 0.35, 0.24] as const;
/** The same for a crown, a dome or a great roof, which lies over half the picture and would tint all of it. */
const FAINT = [0.65, 0.4, 0.24, 0.13] as const;
const STEP_SECONDS = 0.05;
/** Seconds that something which hides nobody any more stays see-through. */
const LINGERS = 0.35;

/** Makes shaders ahead (`PixelPipeline.prepare`). */
export type Prepare = (thing: THREE.Object3D) => Promise<void>;

/** Something that may stand between the camera and the player, and turns see-through as a whole. */
export abstract class Hider {
  /** Whether it is one of the houses, of which only two are seen through at once. */
  abstract readonly counts: boolean;
  private step = 0;
  private wanted = false;
  /** Seconds since it last hid anybody. */
  private idle = 0;
  private since = 0;
  private made: 'no' | 'asked' | 'yes' = 'no';

  /** Which spots of a body it covers, one bit for each. */
  abstract covers(body: readonly Seen[], sight: Sight): number;
  /** Its shapes as they are while it is seen through, to have their shaders made with. */
  protected abstract glass(): THREE.Object3D;
  /** Is drawn as glass from now on, or solid again. */
  protected abstract swap(isGlass: boolean): void;
  /** Hands on how solid it is. */
  protected abstract cover(share: number): void;

  /** Whether it is to be seen through. */
  get isWanted(): boolean {
    return this.wanted;
  }

  /** Whether it is anything but solid. */
  get isThrough(): boolean {
    return this.step > 0;
  }

  /** Says whether it is to be seen through, some seconds after the last time. It stays so for a moment longer, if it `mayLinger`. */
  want(isWanted: boolean, delta: number, mayLinger: boolean): void {
    if (isWanted) this.idle = 0;
    else this.idle += delta;
    this.wanted = isWanted || (this.wanted && mayLinger && this.idle < LINGERS);
  }

  /** Fades or comes back by a step when it is time. Call every frame. */
  update(delta: number, prepare: Prepare): void {
    if (!this.wanted && this.step === 0) return;
    if (this.wanted && this.made !== 'yes') {
      this.ask(prepare);
      return;
    }
    this.since += delta;
    if (this.since < STEP_SECONDS) return;
    this.since = 0;
    const steps = this.counts ? STEPS : FAINT;
    const next = Math.min(steps.length, Math.max(0, this.step + (this.wanted ? 1 : -1)));
    if (next === this.step) return;
    if (this.step === 0) this.swap(true);
    if (next === 0) this.swap(false);
    this.step = next;
    const share = steps[next - 1];
    if (share !== undefined) this.cover(share);
  }

  /** Has its shaders made beside the game: until then it stays solid. */
  ask(prepare: Prepare): void {
    if (this.made !== 'no') return;
    this.made = 'asked';
    prepare(this.glass()).then(() => {
      this.made = 'yes';
    });
  }
}
