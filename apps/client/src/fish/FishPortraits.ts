import * as THREE from 'three/webgpu';
import type { FishModel } from './FishModel';
import { finishSprite, type Rgb } from './sprite';

/**
 * Size of a portrait in pixels. The width is a multiple of 64 because that is
 * what reading a picture back from the graphics card needs to avoid padding.
 */
export const PORTRAIT_WIDTH = 128;
export const PORTRAIT_HEIGHT = 80;
/** Empty pixels kept round the fish, for the outline and the swing of its tail. */
const MARGIN = 6;
const OUTLINE: Rgb = [24, 30, 44];
/** The fish is seen from its side, a little from in front and a little from above. */
const VIEW_TURN = (22 * Math.PI) / 180;
const VIEW_TILT = (16 * Math.PI) / 180;
const VIEW_DISTANCE = 10;

/**
 * Draws a fish by itself as a small pixel-art picture, for the catch card and
 * later the collection book and bag. It uses the game's own renderer, its own
 * tiny scene, and fixed studio lighting so a portrait looks the same at noon
 * and at midnight.
 */
export class FishPortraits {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera();
  private readonly target = new THREE.RenderTarget(PORTRAIT_WIDTH, PORTRAIT_HEIGHT, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });
  private readonly savedClear = new THREE.Color();
  private readonly bottomUp: boolean;
  private fish: FishModel | undefined;
  private busy = false;

  constructor(private readonly renderer: THREE.WebGPURenderer) {
    const key = new THREE.DirectionalLight(0xffffff, 3);
    // From above, in front of the fish and on the viewer's side.
    key.position.set(0.7, 1, 0.6);
    this.scene.add(key, new THREE.HemisphereLight(0xffffff, 0x7f8ea3, 1.3));

    const turn = Math.cos(VIEW_TILT);
    this.camera.position
      .set(Math.cos(VIEW_TURN) * turn, Math.sin(VIEW_TILT), Math.sin(VIEW_TURN) * turn)
      .multiplyScalar(VIEW_DISTANCE);
    this.camera.lookAt(0, 0, 0);
    this.camera.near = 0.1;
    this.camera.far = VIEW_DISTANCE * 2;

    // WebGL hands pictures back bottom row first; WebGPU top row first.
    this.bottomUp = !(renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend;
  }

  /** Chooses which fish to draw. The model must not be in another scene. */
  setFish(fish: FishModel | undefined): void {
    if (this.fish) this.scene.remove(this.fish.root);
    this.fish = fish;
    if (!fish) return;
    fish.root.position.copy(fish.centre).negate();
    this.scene.add(fish.root);

    // Scale so the whole fish just fits, whatever its real size.
    const { x: wide, y: tall, z: long } = fish.size;
    const seenLength = long * Math.cos(VIEW_TURN) + wide * Math.sin(VIEW_TURN);
    const seenHeight =
      tall * Math.cos(VIEW_TILT) + (long * Math.sin(VIEW_TURN) + wide) * Math.sin(VIEW_TILT);
    const pixelsPerMetre = Math.min(
      (PORTRAIT_WIDTH - MARGIN * 2) / seenLength,
      (PORTRAIT_HEIGHT - MARGIN * 2) / seenHeight,
    );
    this.camera.left = -PORTRAIT_WIDTH / 2 / pixelsPerMetre;
    this.camera.right = PORTRAIT_WIDTH / 2 / pixelsPerMetre;
    this.camera.top = PORTRAIT_HEIGHT / 2 / pixelsPerMetre;
    this.camera.bottom = -PORTRAIT_HEIGHT / 2 / pixelsPerMetre;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Draws the current fish and returns the finished sprite. Returns nothing
   * if there is no fish or the last picture is still on its way back.
   */
  async capture(): Promise<ImageData | undefined> {
    if (!this.fish || this.busy) return undefined;
    this.busy = true;
    try {
      const { renderer } = this;
      const previousTarget = renderer.getRenderTarget();
      const previousAlpha = renderer.getClearAlpha();
      renderer.getClearColor(this.savedClear);
      renderer.setClearColor(0x000000, 0);
      renderer.setRenderTarget(this.target);
      renderer.render(this.scene, this.camera);
      renderer.setRenderTarget(previousTarget);
      renderer.setClearColor(this.savedClear, previousAlpha);

      const pixels = await renderer.readRenderTargetPixelsAsync(
        this.target,
        0,
        0,
        PORTRAIT_WIDTH,
        PORTRAIT_HEIGHT,
      );
      const sprite = finishSprite(
        pixels as ArrayLike<number>,
        PORTRAIT_WIDTH,
        PORTRAIT_HEIGHT,
        this.bottomUp,
        OUTLINE,
      );
      return new ImageData(sprite, PORTRAIT_WIDTH, PORTRAIT_HEIGHT);
    } finally {
      this.busy = false;
    }
  }
}
