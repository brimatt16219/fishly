import { ChartPanel } from '../ui/ChartPanel';
import type { LandAt } from '../ui/seaChart';
import { CHOICE_STORE, MarkChoice } from './choice';
import { Following } from './Following';
import { Grounds, type MapPart } from './ground';
import { MapMarks, type MarkSources } from './MapMarks';
import { MiniMap, type MiniMapNow } from './MiniMap';
import { SERVICES } from './services';
import type { Spot } from './view';

export interface MapSideOptions extends Omit<MarkSources, 'choice' | 'services' | 'followed'> {
  landAt: LandAt;
  /** Every place as it is built. */
  parts: readonly MapPart[];
  entryOf: ConstructorParameters<typeof Grounds>[2];
  /** Reads and keeps words in this browser. */
  stored: (key: string) => string | null;
  keep: (key: string, words: string) => void;
  say: (words: string) => void;
  /** The small map was pressed. */
  open: () => void;
}

/** What is followed is looked for again so often, in seconds: some of it moves. */
const FOLLOW_EVERY = 1;

/** Both maps, and what they share: what is marked, what is known, and what the player follows. */
export class MapSide {
  readonly panel: ChartPanel;
  readonly mini: MiniMap;
  readonly marks: MapMarks;
  private readonly following: Following;
  private lookedAt = Number.NEGATIVE_INFINITY;

  constructor({ landAt, parts, entryOf, stored, keep, say, open, ...sources }: MapSideOptions) {
    const choice = new MarkChoice(stored(CHOICE_STORE), (words) => keep(CHOICE_STORE, words));
    const following = new Following(say);
    this.following = following;
    this.marks = new MapMarks({
      ...sources,
      choice,
      services: SERVICES,
      followed: () => following.now,
    });
    const { marks } = this;
    const grounds = new Grounds(sources.sea.places, parts, entryOf, marks.known);
    this.panel = new ChartPanel({ landAt, marks, grounds, choice, following });
    this.mini = new MiniMap(grounds, marks, open);
  }

  /** The line for the goal while something from the map is followed, and where that is into `out`. */
  lead(from: Spot, seconds: number, out: { x: number; z: number }): string | undefined {
    const { following } = this;
    if (!following.now) return undefined;
    if (Math.abs(seconds - this.lookedAt) >= FOLLOW_EVERY) {
      this.lookedAt = seconds;
      following.see(this.marks.list(from, { near: true, apart: 3 }));
    }
    const { now } = following;
    if (now) [out.x, out.z] = [now.x, now.z];
    return following.lead(from);
  }

  /** Both maps for this frame. The small one gets nothing while it must be out of the way. */
  update(at: Spot & { facing: number }, small: MiniMapNow | undefined, seconds: number): void {
    this.panel.update(at);
    this.mini.update(small, seconds);
  }
}
