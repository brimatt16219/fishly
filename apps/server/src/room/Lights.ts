import type { Content } from '@fishly/content/secret';
import { nextLight, stream } from '@fishly/shared';

/** The light where it lies now. */
export interface LightNow {
  /** New each time it settles, so that a page tells one from the next. */
  id: string;
  x: number;
  z: number;
  /** Where that is in words, such as "by the ringing stage". */
  words: string;
}

/**
 * The drifting light of one room, the same for everyone in it. It lies in one
 * place for a while, goes out, and after a rest lies on another water. Times
 * are in seconds.
 */
export class Lights {
  private readonly content: Content;
  private readonly seed: () => number;
  /** The place it lies at, or lay at last. */
  private spot: string | undefined;
  private lit = false;
  /** When it goes out, or when it settles again. */
  private until = 0;
  private count = 0;

  constructor(content: Content, seed: () => number) {
    this.content = content;
    this.seed = seed;
  }

  /** Where it lies at this time, if it lies anywhere. */
  at(now: number): LightNow | undefined {
    const { lasts, rest, spots } = this.content.lights;
    if (now >= this.until) {
      if (this.lit) {
        this.lit = false;
        this.until = now + rest.least + (rest.most - rest.least) * stream(this.seed(), 'rest')();
      } else {
        this.settle(nextLight(this.content, this.spot, this.seed()), now + lasts);
      }
    }
    const spot = this.lit ? spots.find(({ id }) => id === this.spot) : undefined;
    return spot && { id: String(this.count), x: spot.x, z: spot.z, words: spot.words };
  }

  /** Whether a bobber here is in its light. */
  covers(x: number, z: number, now: number): boolean {
    const light = this.at(now);
    return (
      light !== undefined && Math.hypot(light.x - x, light.z - z) <= this.content.lights.radius
    );
  }

  /** A development tool: it settles somewhere else at once, or at the place named. */
  move(now: number, spot?: string): void {
    const known = this.content.lights.spots.some(({ id }) => id === spot);
    const to = known && spot ? spot : nextLight(this.content, this.spot, this.seed());
    this.settle(to, now + this.content.lights.lasts);
  }

  private settle(spot: string, until: number): void {
    this.count++;
    this.spot = spot;
    this.lit = true;
    this.until = until;
  }
}
