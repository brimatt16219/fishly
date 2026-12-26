import { DAYLIGHT } from '@fishly/content';
import * as THREE from 'three/webgpu';

/** From how far off its middle the island throws its light on the sea, and from where to where that is seen. */
const FROM = 128;
const SEEN = { near: 118, far: 300 } as const;
const PATCHES = 96;
/** How far each lies from the last, and how high over the sea. */
const APART = 2.3;
const OVER = 0.24;

/** A share of 1 that is always the same for one patch. */
const own = (i: number, k: number): number => {
  const n = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

/**
 * By night the light of Old Daylight lies on the sea as a road of flat gold, from the shore
 * towards whoever is out there. Flat patches, that come and go in steps.
 */
export class GoldRoad {
  readonly mesh: THREE.InstancedMesh;
  private readonly spot = new THREE.Object3D();
  private readonly material = new THREE.MeshBasicMaterial({
    color: 0xffc860,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  constructor() {
    // Pointed at both ends, as light lies on small waves.
    const flat = new THREE.CircleGeometry(0.5, 6).rotateX(-Math.PI / 2);
    this.mesh = new THREE.InstancedMesh(flat, this.material, PATCHES);
    this.mesh.name = 'gold-road';
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = 3;
  }

  update(dark: number, player: { x: number; z: number }, seconds: number): void {
    const { x, z } = DAYLIGHT.light;
    const [dx, dz] = [player.x - x, player.z - z];
    const away = Math.hypot(dx, dz);
    const share = Math.min(1, (away - SEEN.near) / 14, (SEEN.far - away) / 60) * Math.min(1, dark);
    this.mesh.visible = share > 0.05;
    if (!this.mesh.visible) return;
    // Three strengths and no more: it is drawn in flat steps.
    this.material.opacity = Math.ceil(share * 3) * 0.16;
    const [ux, uz] = [dx / away, dz / away];
    // It goes a little past the player, so that it lies over the middle of the picture.
    const last = away + 14;
    const { spot } = this;
    for (let i = 0; i < PATCHES; i++) {
      const out = last - i * APART - own(i, 1) * 2;
      const shines = Math.sin(seconds * (0.7 + own(i, 2)) + i * 2.1) > -0.45;
      const wide = out < FROM ? 0 : (1.6 + own(i, 3) * own(i, 6) * 8) * (shines ? 1 : 0.35);
      const side = (own(i, 4) - 0.5) * 6;
      spot.position.set(x + ux * out + uz * side, OVER, z + uz * out - ux * side);
      spot.rotation.y = Math.atan2(ux, uz);
      spot.scale.set(wide, 1, 0.35 + own(i, 5) * 0.45);
      spot.updateMatrix();
      this.mesh.setMatrixAt(i, spot.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
