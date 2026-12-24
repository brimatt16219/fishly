/**
 * Rain that goes by the clock, over one place alone. All in hours of the
 * game's day, which are real minutes. It falls the same for everybody, so
 * nothing of it is sent (`packages/shared/src/rain.ts`).
 */
export interface RainClock {
  /** It begins at `from`, and every so many hours after that. */
  every: number;
  from: number;
  /** How long it falls, how long before that the leaves tell of it, and how long all of it runs off afterwards. */
  falls: number;
  warns: number;
  dries: number;
  /** In a storm one rain follows another: so many hours between their beginnings. */
  storm: number;
  /** How high the water stands meanwhile, from 0 to 1, if it rains over the whole sea or storms. */
  under: { rain: number; storm: number };
  /** From this height on the river is another water. */
  risen: number;
}

/** Somewhere that no rain of any kind falls: under a roof of leaf, or where it never has. An oval, round its middle. */
export interface Shelter {
  x: number;
  z: number;
  halfX: number;
  halfZ: number;
}
