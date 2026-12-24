import { positionLocal, step, uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { glows } from '../render/glow';
import { poolLevel } from '../water/level';

/** How far round a bobber its colour lies on the water, in metres, in three bands that thin out. */
const REACH = 1.35;
/** The most bobbers whose colour is drawn at once. */
const MOST = 10;

/** A bobber that glows, and in what colour. */
export interface LitBobber {
  x: number;
  z: number;
  color: number;
}

/**
 * The colour that a coral has lent a bobber, lying on the water round it. It
 * thins out in dots of whole pixels, so nothing is blended and the light keeps
 * its colour on every quality level.
 */
export class LentLight {
  readonly group = new THREE.Group();
  private readonly discs: { mesh: THREE.Mesh; color: THREE.Color }[] = [];

  /** Shows the light round these bobbers, and round no others. */
  show(bobbers: readonly LitBobber[], seconds: number): void {
    const shown = bobbers.slice(0, MOST);
    shown.forEach(({ x, z, color }, i) => {
      const disc = this.discs[i] ?? this.build();
      this.discs[i] = disc;
      disc.color.set(color);
      disc.mesh.visible = true;
      disc.mesh.position.set(x, (poolLevel(x, z) ?? 0) + 0.02, z);
      // It breathes a little, a step at a time.
      disc.mesh.scale.setScalar(1 + Math.round(Math.sin(seconds * 2.2 + i) * 2) * 0.03);
    });
    for (const { mesh } of this.discs.slice(shown.length)) mesh.visible = false;
  }

  private build(): { mesh: THREE.Mesh; color: THREE.Color } {
    const color = uniform(new THREE.Color());
    const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    material.colorNode = color;
    const away = positionLocal.xz.length();
    // Whole in the middle, then two of three pixels, then one.
    const share = step(away, REACH * 0.4)
      .mul(0.4)
      .add(step(away, REACH * 0.7).mul(0.32))
      .add(step(away, REACH).mul(0.3));
    material.maskNode = share.greaterThan(bayerThreshold());
    glows(material, color.mul(0.5));
    const geometry = new THREE.CircleGeometry(REACH, 24);
    geometry.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = 2;
    this.group.add(mesh);
    return { mesh, color: color.value };
  }
}
