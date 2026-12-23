import type { QualityLevel } from '../quality/quality';
import type { CameraRig } from '../render/CameraRig';
import type { PixelPipeline } from '../render/PixelPipeline';
import type { InternalSize } from '../render/resolution';
import type { Sun } from '../render/Sun';
import type { Water } from '../water/Water';

/**
 * The most pixels a wide view may draw at each quality level, in times of the
 * usual one. With 2.8 a phone goes from scale 5 to 3 and a computer from 3 to
 * 2. Low is for devices that have nothing to spare, some of them because they
 * proved slow at medium: there a phone stops at 4, and a computer still has
 * its only step. The numbers behind them are in `docs/results.md`.
 */
export const WIDE_MOST: Record<QualityLevel, number> = { low: 2.3, medium: 2.8, high: 2.8 };
/** What a device that turned out slow in the wide view is given in its place: a smaller step. */
const WIDE_LESS = 1.8;

/** The picture's edge moves so many times a second, as everything here moves on twos. */
const STEPS_PER_SECOND = 15;
/** Steps in which it opens out, and draws in. */
const OPENS = 6;
const DRAWS_IN = 3;
/** A veil this far out lies past every corner, with its band of dots. */
const NO_VEIL = 2;

/** Where the edge of the picture is at a step of its opening, as a share of half the screen, from `inner` out. */
export const veilAt = (inner: number, step: number, steps: number): number =>
  step >= steps ? NO_VEIL : inner + ((1 - inner) * step) / steps;

/**
 * The wider view at the helm. The world is drawn larger and shown at a smaller
 * whole scale, so a pixel is as crisp as ever and there is no zooming between
 * the two: the change is one cut. What makes it a movement is a dim frame with
 * a dotted edge. Going wide it starts where the old picture ended and opens
 * outward over the new sea; coming back it draws in to there first.
 */
export class WideView {
  private isWide = false;
  /** Seconds since the change now on its way, and which way it goes. */
  private moving: { to: boolean; since: number } | undefined;
  /** A slow device is given a smaller step, and then none, until the page is loaded again. */
  private slowed = 0;
  /** No frame that opens and draws in, for whoever asks for less motion. */
  calm = false;

  constructor(
    private readonly parts: {
      pipeline: PixelPipeline;
      rig: CameraRig;
      sun: Sun;
      water: Water;
      /** Whatever lays its own pixels on the picture's. */
      sized: readonly { setPictureSize(width: number, height: number): void }[];
      level(): QualityLevel;
      changed(size: InternalSize): void;
    },
  ) {}

  /** Whether more of the world is shown than usual. */
  get on(): boolean {
    return this.isWide;
  }

  /** The most pixels it may draw here, or nothing where it is off for good. */
  private get most(): number | undefined {
    const most = WIDE_MOST[this.parts.level()];
    if (this.slowed === 0) return most;
    return this.slowed === 1 ? Math.min(WIDE_LESS, most) : undefined;
  }

  /** What the picture's scale is and would be. */
  get scales(): { usual: number; wide: number } {
    return this.parts.pipeline.scales(this.most ?? 1);
  }

  /** The window or the level has changed. */
  refit(): void {
    this.apply(this.isWide);
  }

  /**
   * Frames were slow in the wide view: it takes a smaller step from now on, or
   * none. Says whether there was anything to give up.
   */
  slower(): boolean {
    if (!this.isWide) return false;
    const { wide } = this.scales;
    do this.slowed += 1;
    while (this.slowed < 2 && this.scales.wide === wide);
    this.apply(this.isWide);
    return true;
  }

  /** One frame. `wanted` is whether the view should be wide. */
  update(delta: number, wanted: boolean): void {
    const { usual, wide } = this.scales;
    const to = wanted && wide < usual;
    if (this.moving) this.moving.since += delta;
    if (to !== (this.moving?.to ?? this.isWide)) {
      this.moving = { to, since: 0 };
      if (to) this.apply(true);
    }
    const { moving } = this;
    if (!moving) return;
    const inner = wide / usual;
    const steps = moving.to ? OPENS : DRAWS_IN;
    const step = this.calm ? steps : Math.floor(moving.since * STEPS_PER_SECOND);
    const { veil } = this.parts.pipeline;
    veil.value = veilAt(inner, moving.to ? step : steps - Math.min(steps, step + 1), steps);
    if (step < steps) return;
    if (!moving.to) this.apply(false);
    veil.value = NO_VEIL;
    this.moving = undefined;
  }

  /** Everything that depends on the size of the picture follows it here. */
  private apply(wide: boolean): void {
    const { pipeline, rig, sun, water, sized, changed } = this.parts;
    const { most } = this;
    this.isWide = wide && most !== undefined;
    const size = pipeline.setWide(this.isWide ? most : undefined);
    rig.setViewSize(size.width, size.height);
    const { usual } = pipeline.scales(1);
    pipeline.fogReach.value = usual / size.scale;
    sun.setReach(rig.reach);
    water.setReach(rig.reach);
    for (const one of [water, ...sized]) one.setPictureSize(size.width, size.height);
    changed(size);
  }
}
