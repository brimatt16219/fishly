import { createRandom } from '../util/random';

/** The shake picks a new place this many times a second: a jolt, not a wobble. */
const SHAKE_STEPS_PER_SECOND = 24;

/**
 * How the game's moments feel: a short freeze when something lands, the
 * camera shaken by whole game pixels, and a flash of the screen. One place
 * for all of them, so every moment uses the same, and none can blur a pixel.
 *
 * Only a picture. The freeze stops what is drawn moving, never the fishing:
 * the reel, the clock and the connection keep real time.
 */
export class Feel {
  /** Whole game pixels the camera is moved by this frame, across and up. */
  readonly nudge = { x: 0, y: 0 };

  private frozenUntil = 0;
  private shakeFrom = 0;
  private shakeUntil = 0;
  private shakePixels = 0;
  private lastShakeStep = -1;
  private now = 0;
  private readonly random = createRandom(11);

  constructor(private readonly flashElement?: HTMLElement) {}

  /** Holds what is drawn still for a moment, as a hit lands. */
  freeze(seconds: number): void {
    this.frozenUntil = Math.max(this.frozenUntil, this.now + seconds);
  }

  /** Shakes the camera by up to `pixels` game pixels, settling over `seconds`. */
  shake(pixels: number, seconds: number): void {
    const left = this.shakeStrength();
    if (pixels < left) return;
    this.shakePixels = pixels;
    this.shakeFrom = this.now;
    this.shakeUntil = this.now + seconds;
  }

  /** Flashes the whole screen for a moment. `kind` picks the colour in the page's styles. */
  flash(kind: 'light' | 'gold' = 'light'): void {
    const element = this.flashElement;
    if (!element) return;
    element.className = '';
    // Read the layout so the animation starts again from its first step.
    void element.offsetWidth;
    element.className = kind;
  }

  get frozen(): boolean {
    return this.now < this.frozenUntil;
  }

  /**
   * Call once a frame with page seconds. Returns how many seconds things that
   * are drawn should move this frame: none while frozen.
   */
  update(seconds: number, delta: number): number {
    this.now = seconds;
    this.updateShake();
    return this.frozen ? 0 : delta;
  }

  private shakeStrength(): number {
    if (this.now >= this.shakeUntil) return 0;
    const left = (this.shakeUntil - this.now) / (this.shakeUntil - this.shakeFrom);
    return this.shakePixels * left;
  }

  private updateShake(): void {
    const strength = Math.floor(this.shakeStrength() + 0.5);
    if (strength <= 0) {
      this.nudge.x = 0;
      this.nudge.y = 0;
      this.lastShakeStep = -1;
      return;
    }
    const step = Math.floor(this.now * SHAKE_STEPS_PER_SECOND);
    if (step === this.lastShakeStep) return;
    this.lastShakeStep = step;
    // Each step lands somewhere new, never the same place twice running.
    let x = 0;
    let y = 0;
    do {
      x = Math.round((this.random() * 2 - 1) * strength);
      y = Math.round((this.random() * 2 - 1) * strength);
    } while (x === this.nudge.x && y === this.nudge.y);
    this.nudge.x = x;
    this.nudge.y = y;
  }
}
