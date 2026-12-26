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
/** The nearest view is this many times the usual scale. */
const NEAREST = 2;
/** A veil this far out lies past every corner, with its band of dots. */
const NO_VEIL = 2;

/** Where the edge of the picture is at a step of its opening, as a share of half the screen, from `inner` out. */
export const veilAt = (inner: number, step: number, steps: number): number =>
  step >= steps ? NO_VEIL : inner + ((1 - inner) * step) / steps;

/** Why the view is wide: a boat is under way, or the game itself shows something far off. */
export type Widened = 'helm' | 'shown';

/** The scale nearest to the one wanted that a player may have, between the wide one and twice the usual one. */
export const scaleWithin = (wanted: number, wide: number, usual: number): number =>
  Math.max(wide, Math.min(usual * NEAREST, wanted));

/**
 * How much of the world is shown: nearer or farther as the player likes, and
 * wider at the helm. The world is drawn larger or smaller and shown at another
 * whole scale, so a pixel is as crisp as ever and there is nothing between two
 * steps. A step of the wheel is one cut. What makes a movement of the change at
 * the helm is a dim frame with a dotted edge: going wide it starts where the
 * old picture ended and opens outward over the new sea; coming back it draws in
 * to there first.
 */
export class WideView {
  /** What is shown now, and undefined for the usual scale of the screen. */
  private scale: number | undefined;
  /** The change now on its way, and how long it has been. */
  private moving: { to: number; inner: number; opens: boolean; since: number } | undefined;
  /** Steps from the usual scale the player has chosen, nearer above nothing; at the helm for themselves, if at all. */
  private steps = 0;
  private helmSteps: number | undefined;
  private widened: Widened | undefined;
  private isPlain = false;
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

  /** The most pixels it may draw here, or the usual number where it is off for good. */
  private get most(): number {
    const most = WIDE_MOST[this.parts.level()];
    if (this.slowed === 0) return most;
    return this.slowed === 1 ? Math.min(WIDE_LESS, most) : 1;
  }

  /** What the picture's scale is and would be. */
  get scales(): { usual: number; wide: number } {
    return this.parts.pipeline.scales(this.most);
  }

  private get now(): number {
    return this.scale ?? this.scales.usual;
  }

  /** The scale that all of it comes to. */
  private get goal(): number {
    const { usual, wide } = this.scales;
    if (this.widened === 'shown') return wide;
    if (this.isPlain) return usual;
    const own = scaleWithin(usual + this.steps, wide, usual);
    if (this.widened === undefined) return own;
    return this.helmSteps === undefined
      ? Math.min(own, wide)
      : scaleWithin(usual + this.helmSteps, wide, usual);
  }

  /** What the player has chosen ashore, to be kept: steps from the usual view, nearer above nothing. */
  get chosen(): number {
    return this.steps;
  }

  set chosen(steps: number) {
    this.steps = Number.isFinite(steps) ? Math.round(steps) : 0;
  }

  /** A step nearer (1) or farther (-1). What is chosen at the helm is for the helm. Says whether anything changed. */
  zoom(step: number): boolean {
    if (this.isPlain || this.widened === 'shown') return false;
    const { usual, wide } = this.scales;
    const to = scaleWithin(this.goal + step, wide, usual);
    if (to === this.goal) return false;
    if (this.widened === 'helm') this.helmSteps = to - usual;
    else this.steps = to - usual;
    return true;
  }

  /** Remembers what the player has chosen, ashore and at the helm, and gives what puts it back. */
  keep(): () => void {
    const { steps, helmSteps } = this;
    return () => {
      this.steps = steps;
      this.helmSteps = helmSteps;
    };
  }

  /** The window or the level has changed. */
  refit(): void {
    this.apply(this.goal);
    this.end();
  }

  /**
   * Frames were slow while more than usual was shown: it takes a smaller step
   * from now on, or none. Says whether there was anything to give up.
   */
  slower(): boolean {
    if (this.now >= this.scales.usual) return false;
    const { wide } = this.scales;
    do this.slowed += 1;
    while (this.slowed < 2 && this.scales.wide === wide);
    this.refit();
    return true;
  }

  /** One frame: why the view should be wide, if it should, and whether it has to be the usual one. */
  update(delta: number, widened: Widened | undefined, isPlain = false): void {
    const isCut = widened === this.widened;
    this.widened = widened;
    this.isPlain = isPlain;
    const to = this.goal;
    if (this.moving) this.moving.since += delta;
    if (to !== (this.moving?.to ?? this.now)) {
      const from = this.now;
      if (to === from || (isCut && !this.moving)) {
        this.apply(to);
        this.end();
        return;
      }
      const opens = to < from;
      this.moving = { to, opens, inner: opens ? to / from : from / to, since: 0 };
      if (opens) this.apply(to);
    }
    const { moving } = this;
    if (!moving) return;
    const steps = moving.opens ? OPENS : DRAWS_IN;
    const step = this.calm ? steps : Math.floor(moving.since * STEPS_PER_SECOND);
    this.parts.pipeline.veil.value = veilAt(
      moving.inner,
      moving.opens ? step : steps - Math.min(steps, step + 1),
      steps,
    );
    if (step < steps) return;
    if (!moving.opens) this.apply(moving.to);
    this.end();
  }

  private end(): void {
    this.moving = undefined;
    this.parts.pipeline.veil.value = NO_VEIL;
  }

  /** Everything that depends on the size of the picture follows it here. */
  private apply(scale: number): void {
    const { pipeline, rig, sun, water, sized, changed } = this.parts;
    const { usual } = this.scales;
    this.scale = scale === usual ? undefined : scale;
    const size = pipeline.setScale(this.scale);
    rig.setViewSize(size.width, size.height);
    pipeline.fogReach.value = usual / size.scale;
    sun.setReach(rig.reach);
    water.setReach(rig.reach);
    for (const one of [water, ...sized]) one.setPictureSize(size.width, size.height);
    changed(size);
  }
}
