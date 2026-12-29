import type { MapMark } from './MapMarks';
import type { Spot } from './view';

/** Nearer than this to what they follow the player is there, in metres. */
const THERE = 4;

/** How far off something is: by the metre while one can walk there, and by tens beyond. */
export const farAway = (away: number): string =>
  `${away < 100 ? Math.max(1, Math.round(away)) : Math.round(away / 10) * 10} m`;

/** What the player follows from the map: the goal line names it and the arrow points to it until they are there. */
export class Following {
  private mark: MapMark | undefined;

  constructor(private readonly say: (words: string) => void) {}

  get now(): (Spot & { id: string; name: string }) | undefined {
    const { mark } = this;
    return mark && { id: mark.id, name: mark.name, x: mark.x, z: mark.z };
  }

  is(id: string): boolean {
    return this.mark?.id === id;
  }

  /** Follows a mark, or lets go of the one that is followed already. */
  turn(mark: MapMark): void {
    this.mark = this.is(mark.id) ? undefined : mark;
  }

  /** Some of them move: the marks as they are now. One that is gone stays where it was last. */
  see(marks: readonly MapMark[]): void {
    const { mark } = this;
    if (mark) this.mark = marks.find(({ id }) => id === mark.id) ?? mark;
  }

  /** The line of the goal, while something is followed. Where that is now is in `now`. */
  lead(from: Spot): string | undefined {
    const { mark } = this;
    if (!mark) return undefined;
    const away = Math.hypot(mark.x - from.x, mark.z - from.z);
    // One is at a place as soon as one is ashore on it, however large it is.
    if (away <= Math.max(THERE, (mark.place?.radius ?? 0) * 0.8)) {
      this.mark = undefined;
      this.say(`${mark.name}: here it is.`);
      return undefined;
    }
    return `To ${mark.name}, ${farAway(away)}`;
  }
}
