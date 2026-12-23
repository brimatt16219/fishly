import * as THREE from 'three/webgpu';
import { snapToGrid } from './snap';

/** Width in metres of the square area the shadow map covers, at the least. */
const SHADOW_BOX = 72;
/** It grows in steps of so many metres. */
const SHADOW_BOX_STEP = 8;
const SHADOW_MAP_SIZE = 2048;
const LIGHT_DISTANCE = 80;

/**
 * The sun or moon: one directional light with one shadow map.
 *
 * The shadow map follows the camera. It moves in steps of one shadow pixel,
 * measured against the world, so shadow edges do not crawl as the camera moves.
 */
export class Sun {
  readonly light = new THREE.DirectionalLight(0xfff0d8, 3);

  private readonly direction = new THREE.Vector3(0.45, 0.8, 0.35).normalize();
  private mapSize = SHADOW_MAP_SIZE;
  private box = SHADOW_BOX;
  /** Whether a frame has been drawn yet. Before the first, nothing is built to go stale. */
  private drawn = false;
  private readonly axisX = new THREE.Vector3();
  private readonly axisY = new THREE.Vector3();
  private readonly target = new THREE.Vector3();

  constructor(scene: THREE.Scene) {
    const { light } = this;
    light.castShadow = true;
    light.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
    this.setBox(SHADOW_BOX);
    light.shadow.camera.near = 1;
    light.shadow.camera.far = LIGHT_DISTANCE * 2;
    light.shadow.bias = -0.0005;
    light.shadow.normalBias = 0.04;
    scene.add(light, light.target);
    this.setDirection(this.direction);
  }

  /**
   * Sets the width of the square shadow picture in pixels. 0 turns cast
   * shadows off altogether.
   */
  setShadowMapSize(size: number): void {
    if (size <= 0) {
      this.light.castShadow = false;
      return;
    }
    const resized = size !== this.mapSize;
    this.mapSize = size;
    this.light.shadow.mapSize.set(size, size);
    this.light.castShadow = true;
    // A new size is not simply set. Three.js throws the old shadow texture
    // away when the size changes, and shaders built for the mirrored picture
    // can be left pointing at it, after which the browser refuses every
    // mirrored frame. Disposing of the light makes Three.js drop its shadow
    // and every shader that reads it, and build them afresh at the new size.
    if (resized && this.drawn) this.light.dispose();
  }

  /**
   * Covers ground to this many metres from the middle of the picture. The
   * shadow picture keeps its size, so shadows are coarser in a wider one.
   */
  setReach(metres: number): void {
    const wanted = Math.max(
      SHADOW_BOX,
      Math.ceil((metres * 2) / SHADOW_BOX_STEP) * SHADOW_BOX_STEP,
    );
    if (wanted !== this.box) this.setBox(wanted);
  }

  private setBox(metres: number): void {
    this.box = metres;
    const { camera } = this.light.shadow;
    camera.left = -metres / 2;
    camera.right = metres / 2;
    camera.top = metres / 2;
    camera.bottom = -metres / 2;
    camera.updateProjectionMatrix();
  }

  /** `towardSun` points from the ground up at the light. */
  setDirection(towardSun: THREE.Vector3): void {
    this.direction.copy(towardSun).normalize();
    this.axisX.crossVectors(THREE.Object3D.DEFAULT_UP, this.direction).normalize();
    this.axisY.crossVectors(this.direction, this.axisX).normalize();
  }

  /** Centres the shadow map on `focus`, in whole shadow pixels. */
  update(focus: THREE.Vector3): void {
    this.drawn = true;
    const cellsPerMetre = this.mapSize / this.box;
    const x = snapToGrid(focus.dot(this.axisX), cellsPerMetre);
    const y = snapToGrid(focus.dot(this.axisY), cellsPerMetre);
    this.target
      .copy(focus)
      .addScaledVector(this.axisX, -x.remainder / cellsPerMetre)
      .addScaledVector(this.axisY, -y.remainder / cellsPerMetre);
    this.light.target.position.copy(this.target);
    this.light.position.copy(this.target).addScaledVector(this.direction, LIGHT_DISTANCE);
    this.light.target.updateMatrixWorld();
  }
}
