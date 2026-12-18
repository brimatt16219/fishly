/**
 * Everything that makes one species look the way it does. A fish is never
 * modelled by hand: the generator in `FishModel.ts` builds it from these
 * numbers, so a new species is a new entry of data.
 *
 * Lengths are shares of the body length unless they say otherwise, so a
 * design keeps its shape when the fish is made bigger or smaller.
 */
export interface FishDesign {
  id: string;
  name: string;
  /** Nose to the base of the tail, in metres. */
  length: number;
  /** Height of the body at its tallest, as a share of its length. */
  depth: number;
  /** Thickness at its thickest, as a share of its tallest height. */
  girth: number;
  /** Where along the body it is tallest: 0 is the nose, 1 the base of the tail. */
  peak: number;
  /** 0 is a long pointed snout, 1 a blunt round head. */
  snout: number;
  /** Height where the tail joins, as a share of the tallest height. */
  stalk: number;
  /** Share of the body's height that hangs below its centre line. 0.5 is even. */
  belly: number;
  tail: {
    shape: 'fork' | 'fan' | 'point';
    length: number;
    /** How far each half of the tail reaches above and below the centre line. */
    spread: number;
  };
  /** The fin along the back. */
  dorsal: FinDesign | null;
  /** The fin under the body, near the tail. */
  anal: FinDesign | null;
  /** Length of the side fins behind the head. 0 leaves them off. */
  pectoral: number;
  /** Length of the fin under the belly. 0 leaves it off. */
  pelvic: number;
  /** Eye size as a share of the tallest height. */
  eye: number;
  colors: FishColors;
  pattern: {
    kind: 'none' | 'stripe' | 'bars' | 'spots';
    color: number;
    /** How many bars, or how thickly spotted from 0 to 1. Unused by the others. */
    amount: number;
  };
}

export interface FinDesign {
  shape: 'sail' | 'spikes' | 'low';
  /** Where the fin starts and ends along the body, 0 nose to 1 tail. */
  from: number;
  to: number;
  height: number;
}

export interface FishColors {
  back: number;
  side: number;
  belly: number;
  fin: number;
  eye: number;
}
