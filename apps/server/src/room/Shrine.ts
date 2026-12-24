import { RARE_WEATHERS, type ShrineRules, type Wish } from '@fishly/content';
import {
  DAWN_HOUR,
  DUSK_HOUR,
  type HalfDay,
  halfDay,
  type ShrineProblem,
  type WeatherNow,
  type WishView,
} from '@fishly/shared';

/** Seconds the clock takes to run on to a wished dawn or dusk. */
export const RUNS_ON = 10;

const PART_HALF = { dawn: 'day', dusk: 'night' } as const satisfies Record<string, HalfDay>;

/** What the shrine has to know of the room as it stands. */
export interface ShrineSky {
  hour: number;
  weather: string;
  /** Real seconds to an hour of the game. */
  hourSeconds: number;
  /** The bell rings, or something great is awake: no wish is taken. */
  busy: boolean;
}

/** Hours from one hour to another, going forward. */
const hoursTo = (from: number, to: number): number => (((to - from) % 24) + 24) % 24 || 24;

/**
 * The wishes granted by the offering shrine, for the whole room. It keeps
 * what somebody has paid for from being cut short by somebody else, and a rare
 * sky from being cut short by anybody, however it came. It says what each wish
 * would bring now. Paying is the room's part.
 */
export class Shrine {
  private readonly rules: ShrineRules;
  /** When each wish was last granted, in seconds on the room's clock. */
  private readonly granted = new Map<string, number>();
  /** A wished sky holds over this many more dawns and dusks; nothing when none does. */
  private holds: number | undefined;
  /** The rare weather that is to come. */
  private promised: Extract<Wish, { by: 'rare' }> | undefined;

  constructor(rules: ShrineRules) {
    this.rules = rules;
  }

  wishOf(id: string): Wish | undefined {
    return this.rules.wishes.find((wish) => wish.id === id);
  }

  /** Whether a wish may be asked for now, and what it would bring. */
  look(wish: Wish, sky: ShrineSky, now: number): WishView {
    const no = (problem: ShrineProblem, seconds?: number): WishView => ({
      id: wish.id,
      problem,
      ...(seconds !== undefined && { seconds: Math.ceil(seconds) }),
    });
    const rested = now - (this.granted.get(wish.id) ?? Number.NEGATIVE_INFINITY);
    if (rested < this.rules.rests) return no('rests', this.rules.rests - rested);
    if (sky.busy) return no('busy');
    const left = this.secondsLeft(sky);
    if (wish.by === 'rare') {
      if (this.promised) return no('held');
      return { id: wish.id };
    }
    // A rare sky is everybody's until it is over: no other, and no hour, takes it away.
    if (RARE_WEATHERS.some((id) => id === sky.weather)) return no('rare', left);
    if (this.holds !== undefined) return no('held', left);
    if (wish.by === 'hour') {
      return PART_HALF[wish.part] === halfDay(sky.hour) ? no('already') : { id: wish.id };
    }
    if (wish.weather === sky.weather) return no('already');
    return { id: wish.id, minutes: Math.max(1, Math.floor(this.wouldHold(sky).seconds / 60)) };
  }

  /** Grants a wish that `look` had nothing against. The room then does what it says. */
  grant(wish: Wish, sky: ShrineSky, now: number): void {
    this.granted.set(wish.id, now);
    if (wish.by === 'weather') this.holds = this.wouldHold(sky).changes;
    else if (wish.by === 'rare') this.promised = wish;
  }

  /** The weather at a dawn or a dusk: what was due, unless something wished for holds or comes. */
  turned(half: HalfDay, before: WeatherNow, due: WeatherNow): WeatherNow {
    if (this.holds !== undefined && this.holds > 0) {
      this.holds--;
      return { ...due, weather: before.weather };
    }
    this.holds = undefined;
    if (this.promised && PART_HALF[this.promised.part] === half) {
      const { weather } = this.promised;
      this.promised = undefined;
      return { ...due, weather };
    }
    return due;
  }

  /** How long a weather wished for now would hold: over how many changes, and for how many seconds in all. */
  private wouldHold(sky: ShrineSky): { changes: number; seconds: number } {
    const first = this.toChange(sky);
    if (first >= this.rules.leastHold) return { changes: 0, seconds: first };
    return { changes: 1, seconds: first + this.halfAfter(sky) };
  }

  /** Seconds until the sky that holds now is over. */
  private secondsLeft(sky: ShrineSky): number {
    return this.toChange(sky) + (this.holds ? this.halfAfter(sky) : 0);
  }

  private toChange({ hour, hourSeconds }: ShrineSky): number {
    return Math.min(hoursTo(hour, DAWN_HOUR), hoursTo(hour, DUSK_HOUR)) * hourSeconds;
  }

  private halfAfter({ hour, hourSeconds }: ShrineSky): number {
    const day = DUSK_HOUR - DAWN_HOUR;
    return (halfDay(hour) === 'day' ? 24 - day : day) * hourSeconds;
  }
}
