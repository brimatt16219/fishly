import type { FishColors, FishLook, TimeOfDay } from './types.ts';

/**
 * What the fish kit draws besides a body and its parts (task 5.47): a picture on the skin,
 * small animals that go along with a fish, and a look that changes with the hour.
 * `apps/client/src/fish/extras.ts` draws the first two.
 */

/** A picture in whole pixels on both flanks. It reads the right way round from either side. */
export interface SkinPicture {
  /** One letter for each pixel, top row first. A dot is bare skin. */
  rows: readonly string[];
  inks: Readonly<Record<string, number>>;
  /** From where to where along the body: 0 is the nose, 1 the base of the tail. */
  from: number;
  to: number;
  /** From how far down the flank to how far: 0 is the back, 1 the belly. */
  top?: number;
  bottom?: number;
  glows?: true;
}

/** A smaller animal beside the fish, which swims along with it wherever it goes. */
export interface Companion {
  /** How long it is, as a share of the fish. */
  size: number;
  /** Where its middle is, in lengths of the fish: along it from the nose, up from its middle line, and out to its left. */
  at: number;
  up: number;
  out?: number;
  /** Those of the fish itself, if left out. */
  colors?: FishColors;
  /** It is another of the same kind: the other mitten. Else it is a plain small fish. */
  twin?: true;
  /** What else is different about it. */
  look?: Omit<Partial<FishLook>, 'length' | 'colors' | 'company' | 'carries' | 'picture'>;
  /** Degrees its nose is turned up. */
  tilt?: number;
  /** It swims the other way, nose to tail with the fish. */
  back?: true;
}

/** What is different about a fish at some hours. */
export interface HourLook {
  time: readonly TimeOfDay[];
  look: Omit<Partial<FishLook>, 'length' | 'byHour'>;
  /** What the book says of it. */
  book: string;
}

/** What a Shiny one of a species has that no other has. Lists are added to the fish's own. */
export interface ShinyOwn {
  /** What the book says of it, for whoever has landed one. */
  book: string;
  look: Pick<Partial<FishLook>, 'carries' | 'company' | 'parts' | 'marks' | 'picture' | 'eyesAt'>;
}
