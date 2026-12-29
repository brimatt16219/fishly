import type * as THREE from 'three/webgpu';
import { GroundIndex } from './GroundIndex';

/** How far above the feet to start looking, so a step up is found. */
const STEP_UP = 0.9;
/** How far below the feet ground still counts, so a step down is found. */
const STEP_DOWN = 1.6;
/**
 * How far above the feet a deck is felt for. The walk map lets a player wade
 * beside a dock, and where the shore drops steeply the deck stands higher
 * above the feet than any step: stepping onto it from there climbs up.
 */
const DECK_UP = 3;
/**
 * Half the width of a pair of feet. The ground is felt for at the middle and
 * at four places round it, and the highest wins, so that a foot does not drop
 * through the gap between two planks.
 */
const FOOT = 0.14;
/** No land a player can stand on is higher than this. The late areas climb. */
const HIGHEST_LAND = 32;
const FEELERS: readonly (readonly [number, number])[] = [
  [0, 0],
  [FOOT, 0],
  [-FOOT, 0],
  [0, FOOT],
  [0, -FOOT],
];

/**
 * Finds the height of the ground under a spot, so the character walks up
 * steps and down onto the beach. This is for the look only: where a player
 * may stand is decided by the walk map in `@fishly/shared`, which the room
 * checks too.
 */
export class Footing {
  private readonly index = new GroundIndex();
  /** How high the land and the decks are at the spot last asked about. */
  private readonly land: number[] = [];
  private readonly planks: number[] = [];

  /**
   * `decks` are docks, stairs and bridges: felt for from higher up than the
   * land. Both lists are read afresh each time, as islands come and go.
   */
  constructor(
    private readonly surfaces: THREE.Object3D[],
    private readonly decks: THREE.Object3D[] = [],
    /** Decks that come and go, asked for each time. */
    private readonly more: () => readonly THREE.Object3D[] = () => [],
  ) {}

  /** The ground's height under a spot, or `undefined` where there is none. */
  heightAt(x: number, feet: number, z: number): number | undefined {
    this.feel(x, z);
    return this.under(feet);
  }

  /** The height of the land at a spot, however high it is, or `undefined` where there is none. */
  landAt(x: number, z: number): number | undefined {
    this.land.length = 0;
    this.index.add(this.surfaces, x, z, this.land);
    for (let feet = HIGHEST_LAND; feet > -STEP_DOWN; feet -= STEP_UP + STEP_DOWN) {
      const height = highest(this.land, feet, STEP_UP);
      if (height !== undefined) return height;
    }
    return undefined;
  }

  /**
   * The height of the ground or the deck at a spot, however high it is: for
   * feet that the room has put somewhere else, which know no height to look from.
   */
  topAt(x: number, z: number): number | undefined {
    this.feel(x, z);
    for (let feet = HIGHEST_LAND; feet > -STEP_DOWN; feet -= STEP_UP + STEP_DOWN) {
      const height = this.under(feet);
      if (height !== undefined) return height;
    }
    return undefined;
  }

  /** Feels for all that lies under and over a pair of feet, once for every height asked about. */
  private feel(x: number, z: number): void {
    this.land.length = 0;
    this.planks.length = 0;
    const more = this.more();
    for (const [dx, dz] of FEELERS) {
      this.index.add(this.surfaces, x + dx, z + dz, this.land);
      this.index.add(this.decks, x + dx, z + dz, this.planks);
      this.index.add(more, x + dx, z + dz, this.planks);
    }
  }

  private under(feet: number): number | undefined {
    const land = highest(this.land, feet, STEP_UP);
    const deck = highest(this.planks, feet, DECK_UP);
    return land === undefined || (deck !== undefined && deck > land) ? deck : land;
  }
}

/** The highest of these that feet at a height can step up or down to. */
function highest(heights: readonly number[], feet: number, up: number): number | undefined {
  let best: number | undefined;
  for (const height of heights) {
    if (height > feet + up || height < feet - STEP_DOWN) continue;
    if (best === undefined || height > best) best = height;
  }
  return best;
}
