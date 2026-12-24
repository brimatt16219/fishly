import * as THREE from 'three/webgpu';
import { finishSprite, type Rgb } from './sprite';

/** The dark line round every sprite made from a model. */
export const OUTLINE: Rgb = [24, 30, 44];

/** The fixed studio light portraits are drawn in, so they look the same at noon and at midnight. */
export function studioLights(): THREE.Light[] {
  const key = new THREE.DirectionalLight(0xffffff, 3);
  // From above, in front of the model and on the viewer's side.
  key.position.set(0.7, 1, 0.6);
  return [key, new THREE.HemisphereLight(0xffffff, 0x7f8ea3, 1.3)];
}

/** A small picture to draw into. The width must be a multiple of 64 to be read back. */
export function portraitTarget(width: number, height: number): THREE.RenderTarget {
  return new THREE.RenderTarget(width, height, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });
}

const savedClear = new THREE.Color();

/** Draws a scene of its own with the game's renderer, and gives it back as a finished sprite. */
export async function captureSprite(
  renderer: THREE.WebGPURenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  target: THREE.RenderTarget,
): Promise<ImageData> {
  const { width, height } = target;
  const previousTarget = renderer.getRenderTarget();
  const previousOutputs = renderer.getMRT();
  const previousAlpha = renderer.getClearAlpha();
  renderer.getClearColor(savedClear);
  renderer.setClearColor(0x000000, 0);
  // Between two steps of `PixelPipeline.prepare` the layers of the world's own picture are still set,
  // and a shader made for those writes nothing into a picture of one layer.
  renderer.setMRT(null);
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(previousTarget);
  renderer.setMRT(previousOutputs);
  renderer.setClearColor(savedClear, previousAlpha);

  const pixels = await renderer.readRenderTargetPixelsAsync(target, 0, 0, width, height);
  // WebGL hands pictures back bottom row first; WebGPU top row first.
  const bottomUp = !(renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend;
  const sprite = finishSprite(pixels as ArrayLike<number>, width, height, bottomUp, OUTLINE);
  return new ImageData(sprite, width, height);
}
