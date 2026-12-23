import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

const STRING_POINTS = 14;
const STRING_COLOR = 0xf4f4ee;
/** The kite flies this far over its bait and past it, in metres. */
const OVER = 2.1;
const PAST = 1.1;
const BOWS = 5;
/** Metres of tail between two bows. */
const BOW_EVERY = 0.34;

/** Which way the camera looks from, in radians. A kite shows whoever watches its face: from its edge it is a line. */
let watched = Math.PI / 4;
export function watchKitesFrom(yaw: number): void {
  watched = yaw;
}

/**
 * The kite that a bait hangs from at Kitehook Bluff: cloth, a tail of bows, the
 * string from the rod up to it and the line from it down to the bait, and the
 * bait's shadow on the cloud, which says how high it hangs. Only a picture:
 * `FishingLine` says where the bait is.
 */
export class KiteRig {
  readonly object = new THREE.Group();
  /** Where the kite is, in the world. */
  readonly at = new THREE.Vector3();
  private readonly looks: { kite: THREE.Object3D; bows: THREE.Object3D[] }[];
  private readonly up: THREE.Line;
  private readonly down: THREE.Line;
  private readonly shadow: THREE.Mesh;
  private readonly point = new THREE.Vector3();
  private readonly away = new THREE.Vector3();

  constructor(models: ModelLibrary) {
    this.object.name = 'kite';
    this.looks = [0, 1].map((version) => {
      const kite = models.spawn('angler-kite', version);
      const bows = Array.from({ length: BOWS }, () => models.spawn('angler-kite-bow', version));
      for (const one of [kite, ...bows]) {
        one.traverse((child) => {
          child.castShadow = false;
        });
        this.object.add(one);
      }
      return { kite, bows };
    });
    this.up = string(STRING_POINTS);
    this.down = string(2);
    const round = new THREE.CircleGeometry(0.34, 8);
    round.rotateX(-Math.PI / 2);
    this.shadow = new THREE.Mesh(round, new THREE.MeshBasicNodeMaterial({ color: 0x7f93bd }));
    this.object.add(this.up, this.down, this.shadow);
    this.object.traverse((child) => {
      child.raycast = () => {};
      child.frustumCulled = false;
    });
  }

  /** `level`: how high the cloud lies under it. `pull`: how hard something pulls, from 0. */
  update(
    tip: THREE.Vector3,
    bait: THREE.Vector3,
    { own, level, pull, seconds }: { own: boolean; level: number; pull: number; seconds: number },
  ): void {
    const { at, away } = this;
    away.set(bait.x - tip.x, 0, bait.z - tip.z);
    const far = away.length();
    if (far > 0.01) away.divideScalar(far);
    // Close to the rod, as it goes up and comes in, it is close to its bait too.
    const out = Math.min(1, far / 3);
    // It tugs at its string, and dips when something else does.
    const sway = Math.sin(seconds * 1.7) * 0.16 + Math.sin(seconds * 2.9 + 1) * 0.08;
    at.set(
      bait.x + away.x * PAST * out - away.z * sway,
      bait.y + (OVER - pull * 0.5) * (0.35 + 0.65 * out) + Math.sin(seconds * 2.3) * 0.09,
      bait.z + away.z * PAST * out + away.x * sway,
    );
    this.looks.forEach(({ kite, bows }, version) => {
      const isIt = version === (own ? 1 : 0);
      kite.visible = isIt;
      kite.position.copy(at);
      // Leaning back on the wind, and over towards where its string goes.
      const lean = (away.x * Math.cos(watched) - away.z * Math.sin(watched)) * 0.3;
      kite.rotation.set(-0.4 + pull * 0.3, watched, sway * 1.2 - lean, 'YXZ');
      bows.forEach((bow, i) => {
        bow.visible = isIt;
        const down = 0.72 + (i + 1) * BOW_EVERY;
        const wave = Math.sin(seconds * 4.2 - i * 0.9) * 0.09 * (i + 1) * 0.6;
        bow.position.set(
          at.x + away.x * down * 0.45 - away.z * wave,
          at.y - down * 0.8,
          at.z + away.z * down * 0.45 + away.x * wave,
        );
        bow.rotation.set(0, kite.rotation.y, wave * 3);
      });
    });
    const run = this.up.geometry.getAttribute('position');
    for (let i = 0; i < STRING_POINTS; i++) {
      const along = i / (STRING_POINTS - 1);
      this.point.lerpVectors(tip, at, along);
      this.point.y -= (0.7 - pull * 0.5) * 4 * along * (1 - along) * 0.6;
      run.setXYZ(i, this.point.x, this.point.y, this.point.z);
    }
    run.needsUpdate = true;
    const drop = this.down.geometry.getAttribute('position');
    drop.setXYZ(0, at.x, at.y - 0.1, at.z);
    drop.setXYZ(1, bait.x, bait.y + 0.2, bait.z);
    drop.needsUpdate = true;
    this.shadow.visible = far > 3;
    this.shadow.position.set(bait.x, level + 0.07, bait.z);
    // Smaller the higher it hangs, in whole steps.
    const size = Math.max(0.45, 1 - Math.floor((bait.y - level) / 1.2) * 0.16);
    this.shadow.scale.setScalar(size);
  }
}

function string(points: number): THREE.Line {
  const geometry = new THREE.BufferGeometry();
  const normals = new Float32Array(points * 3);
  for (let i = 0; i < points; i++) normals[i * 3 + 1] = 1;
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points * 3), 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  return new THREE.Line(geometry, new THREE.LineBasicNodeMaterial({ color: STRING_COLOR }));
}
