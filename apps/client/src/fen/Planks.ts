import { SEA_MAP } from '@fishly/content';
import { openWays, type WalkMap } from '@fishly/shared';
import { uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { glows } from '../render/glow';
import { fenShare } from './look';

/** The most players one lit plank each is laid under. */
const MOST = 12;
/** A plank, across and along, and how high it lies: just under the old streets. */
const PLANK = { wide: 1.2, long: 0.34, thick: 0.06, y: 0.7 } as const;
/** Planks lie where the feet last were in steps of this, so that they do not slide along. */
const EVERY = 0.4;

/**
 * Some old ways of the Fen hold only whoever has earned them. Somebody else
 * who sees a player walk there sees one lit plank under their feet: there is
 * a way here, and I have not earned it yet.
 */
export class Planks {
  readonly mesh: THREE.InstancedMesh;
  private readonly strength = uniform(0.7);
  private readonly matrix = new THREE.Matrix4();
  /** The map with every way there is. */
  private readonly all: WalkMap | undefined;

  constructor(walk: WalkMap | undefined) {
    const every = openWays(SEA_MAP.ways, {
      bell: true,
      awake: 'ithmere',
      quests: ['the-second-bell'],
      puzzles: [],
    });
    this.all = walk?.with(every);
    const material = new THREE.MeshBasicNodeMaterial();
    const light = vec3(0.66, 0.85, 1);
    material.colorNode = light;
    material.maskNode = this.strength.greaterThan(bayerThreshold());
    glows(material, light.mul(0.5));
    this.mesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(PLANK.wide, PLANK.thick, PLANK.long),
      material,
      MOST,
    );
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.raycast = () => {};
  }

  /** How high somebody stands on a way that is not there on `mine`, the map of this player, or nothing if it is there. */
  heightAt(x: number, z: number, mine: WalkMap | undefined): number | undefined {
    if (!mine || !this.all || fenShare(x, z) < 0.5) return undefined;
    if (mine.fits(x, z, EVERY) || !this.all.fits(x, z, EVERY)) return undefined;
    return PLANK.y + PLANK.thick / 2;
  }

  /** Lays them under whoever walks where `mine` has nothing to walk on. */
  update(
    others: Iterable<{ x: number; z: number; facing: number }>,
    mine: WalkMap | undefined,
  ): void {
    let count = 0;
    if (mine) {
      for (const { x, z, facing } of others) {
        if (count >= MOST || this.heightAt(x, z, mine) === undefined) continue;
        this.matrix.makeRotationY(facing);
        this.matrix.setPosition(
          Math.round(x / EVERY) * EVERY,
          PLANK.y,
          Math.round(z / EVERY) * EVERY,
        );
        this.mesh.setMatrixAt(count++, this.matrix);
      }
    }
    this.mesh.count = count;
    if (count > 0) this.mesh.instanceMatrix.needsUpdate = true;
  }
}
