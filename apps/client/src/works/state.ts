import type { StopclockRules, WeighhouseRules } from '@fishly/content';

/**
 * What the clock of Stopclock and the scales of the Weighhouse stand at for
 * the player at this page: as the room has said, and while a panel is open, as
 * the player is trying them. The desk writes it and the shows draw it.
 */
export interface WorksState {
  /** Whether the clock has its hands again. */
  hasHands: boolean;
  /** The hour the room has them at, or null for hands that go with the sun. */
  hands: number | null;
  /** The hour that the player is turning them to, with the panel open. */
  trying: number | null | undefined;
  /** When the basin runs dry, in page seconds. */
  basinUntil: number;
  /** How far the beam leans now: -1 with the stone on the ground, 0 when level. */
  lean: number;
  /** Whether fish lie in the bowl. */
  hasFish: boolean;
  /** The stone's weight, in grams. */
  stone: number;
}

export const newWorks = (): WorksState => ({
  hasHands: false,
  hands: null,
  trying: undefined,
  basinUntil: Number.NEGATIVE_INFINITY,
  lean: -1,
  hasFish: false,
  stone: 4000,
});

/** The hour on the clock's face for this player, or null while it goes with the sun. */
export const handsAt = ({ hasHands, hands, trying }: WorksState): number | null =>
  hasHands ? (trying === undefined ? hands : trying) : null;

const DAY = 24;
/** The shorter way from one hour to another, round the day. */
const between = (from: number, to: number): number => {
  const off = (((to - from) % DAY) + DAY) % DAY;
  return off > DAY / 2 ? off - DAY : off;
};

/** Game hours that go by in a second as the sky runs to another hour. */
const RUNS = 9;

/** Runs an hour towards another by the shorter way, no faster than the sky may. */
export function runTo(from: number, to: number, delta: number): number {
  const off = between(from, to);
  const step = Math.min(Math.abs(off), RUNS * delta);
  return (((from + Math.sign(off) * step) % DAY) + DAY) % DAY;
}

/**
 * The hour of the sky over Stopclock, which is the player's own while they are
 * near it. It runs there and back, so that nobody sees noon turn to midnight
 * between two frames.
 */
export class SkyHour {
  private shown: number | undefined;

  constructor(
    private readonly rules: StopclockRules,
    private readonly middle: { x: number; z: number },
  ) {}

  /** The hour to draw the sky at, or nothing where it is the room's. `real` is the room's. */
  at(state: WorksState, real: number, x: number, z: number, delta: number): number | undefined {
    const near = Math.hypot(x - this.middle.x, z - this.middle.z) <= this.rules.sky;
    const wanted = near ? handsAt(state) : null;
    if (wanted === null && this.shown === undefined) return undefined;
    // Left behind by a long way at once, as for home by the bell: there is no sky to run back.
    if (!near && Math.hypot(x - this.middle.x, z - this.middle.z) > this.rules.sky * 3) {
      this.shown = undefined;
      return undefined;
    }
    const to = wanted ?? real;
    this.shown = runTo(this.shown ?? real, to, delta);
    if (wanted === null && Math.abs(between(this.shown, real)) < 0.02) this.shown = undefined;
    return this.shown;
  }
}

/** Whether a water at a spot is there for the player: the basin of the Weighhouse is not always. */
export const isThere = (
  { water }: WeighhouseRules,
  state: WorksState,
  at: { habitat: string } | undefined,
  seconds: number,
): boolean => at?.habitat !== water || seconds < state.basinUntil;
