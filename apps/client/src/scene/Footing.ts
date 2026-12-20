import * as THREE from 'three/webgpu';

/** How far above the feet to start looking, so a step up is found. */
const STEP_UP = 0.9;
/** How far below the feet ground still counts, so a step down is found. */
const STEP_DOWN = 1.6;
/**
 * Half the width of a pair of feet. The ground is felt for at the middle and
 * at four places round it, and the highest wins, so that a foot does not drop
 * through the gap between two planks.
 */
const FOOT = 0.14;
const FEELERS: readonly (readonly [number, number])[] = [
  [0, 0],
  [FOOT, 0],
  [-FOOT, 0],
  [0, FOOT],
  [0, -FOOT],
];

/**
 * Finds the height of the ground under a spot, so the character walks up
 * steps and down onto the beach. This is for the look of the demo only: it
 * does not stop anyone walking through a wall or off the dock, and the real
 * rules for where a player may stand will live with the server.
 */
export class Footing {
  private readonly ray = new THREE.Raycaster();
  private readonly from = new THREE.Vector3();
  private readonly down = new THREE.Vector3(0, -1, 0);
  private readonly surfaces: THREE.Object3D[];

  constructor(surfaces: readonly THREE.Object3D[]) {
    this.surfaces = [...surfaces];
    this.ray.far = STEP_UP + STEP_DOWN;
  }

  /** The ground's height under a spot, or `undefined` where there is none. */
  heightAt(x: number, feet: number, z: number): number | undefined {
    let highest: number | undefined;
    for (const [dx, dz] of FEELERS) {
      this.ray.set(this.from.set(x + dx, feet + STEP_UP, z + dz), this.down);
      const height = this.ray.intersectObjects(this.surfaces, true)[0]?.point.y;
      if (height !== undefined && (highest === undefined || height > highest)) highest = height;
    }
    return highest;
  }
}
