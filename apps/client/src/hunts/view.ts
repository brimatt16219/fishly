import type { HuntMood } from '@fishly/shared';

/** A great fish in the room's shared state. */
export interface HuntView {
  says: string;
  level: number;
  mood: HuntMood;
  since: number;
  left: number;
  x: number;
  z: number;
  along: number;
  speed: number;
  strength: number;
  lines: number;
  count: number;
  taken: Iterable<number>;
  next: number;
}
