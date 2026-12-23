import * as THREE from 'three/webgpu';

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
  private readonly ray = new THREE.Raycaster();
  private readonly from = new THREE.Vector3();
  private readonly down = new THREE.Vector3(0, -1, 0);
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
    let highest: number | undefined;
    const more = this.more();
    const decks = more.length > 0 ? [...this.decks, ...more] : this.decks;
    for (const [dx, dz] of FEELERS) {
      for (const height of [
        this.feel(x + dx, feet, z + dz, STEP_UP, this.surfaces),
        this.feel(x + dx, feet, z + dz, DECK_UP, decks),
      ]) {
        if (height !== undefined && (highest === undefined || height > highest)) highest = height;
      }
    }
    return highest;
  }

  /** The height of the land at a spot, however high it is, or `undefined` where there is none. */
  landAt(x: number, z: number): number | undefined {
    for (let feet = HIGHEST_LAND; feet > -STEP_DOWN; feet -= STEP_UP + STEP_DOWN) {
      const height = this.feel(x, feet, z, STEP_UP, this.surfaces);
      if (height !== undefined) return height;
    }
    return undefined;
  }

  /**
   * The height of the ground or the deck at a spot, however high it is: for
   * feet that the room has put somewhere else, which know no height to look from.
   */
  topAt(x: number, z: number): number | undefined {
    for (let feet = HIGHEST_LAND; feet > -STEP_DOWN; feet -= STEP_UP + STEP_DOWN) {
      const height = this.heightAt(x, feet, z);
      if (height !== undefined) return height;
    }
    return undefined;
  }

  private feel(
    x: number,
    feet: number,
    z: number,
    up: number,
    surfaces: THREE.Object3D[],
  ): number | undefined {
    if (surfaces.length === 0) return undefined;
    this.ray.far = up + STEP_DOWN;
    this.ray.set(this.from.set(x, feet + up, z), this.down);
    return this.ray.intersectObjects(surfaces, true)[0]?.point.y;
  }
}
