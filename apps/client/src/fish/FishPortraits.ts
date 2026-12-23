import * as THREE from 'three/webgpu';
import { captureSprite, portraitTarget, studioLights } from './capture';
import type { FishModel } from './FishModel';

/**
 * Size of a portrait in pixels. The width is a multiple of 64 because that is
 * what reading a picture back from the graphics card needs to avoid padding.
 */
export const PORTRAIT_WIDTH = 128;
export const PORTRAIT_HEIGHT = 80;
/** Empty pixels kept round the fish, for the outline and the swing of its tail. */
const MARGIN = 6;
/** A small picture, for a slot of the trade window: 48 by 30 out of the middle of one that can be read back. */
export const SMALL = {
  width: 64,
  height: 40,
  shown: { width: 48, height: 30 },
  margin: 1,
} as const;
export interface PortraitSize {
  width: number;
  height: number;
  /** The part in the middle that the fish has to fit in. */
  shown: { width: number; height: number };
  margin: number;
}
const LARGE: PortraitSize = {
  width: PORTRAIT_WIDTH,
  height: PORTRAIT_HEIGHT,
  shown: { width: PORTRAIT_WIDTH, height: PORTRAIT_HEIGHT },
  margin: MARGIN,
};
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
  private readonly target: THREE.RenderTarget;
  private fish: FishModel | undefined;
  private busy = false;

  constructor(
    private readonly renderer: THREE.WebGPURenderer,
    private readonly size: PortraitSize = LARGE,
  ) {
    this.target = portraitTarget(size.width, size.height);
    this.scene.add(...studioLights());

    const turn = Math.cos(VIEW_TILT);
    this.camera.position
      .set(Math.cos(VIEW_TURN) * turn, Math.sin(VIEW_TILT), Math.sin(VIEW_TURN) * turn)
      .multiplyScalar(VIEW_DISTANCE);
    this.camera.lookAt(0, 0, 0);
    this.camera.near = 0.1;
    this.camera.far = VIEW_DISTANCE * 2;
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
    const { width, height, shown, margin } = this.size;
    const pixelsPerMetre = Math.min(
      (shown.width - margin * 2) / seenLength,
      (shown.height - margin * 2) / seenHeight,
    );
    this.camera.left = -width / 2 / pixelsPerMetre;
    this.camera.right = width / 2 / pixelsPerMetre;
    this.camera.top = height / 2 / pixelsPerMetre;
    this.camera.bottom = -height / 2 / pixelsPerMetre;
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
      const image = await captureSprite(this.renderer, this.scene, this.camera, this.target);
      return middleOf(image, this.size.shown);
    } finally {
      this.busy = false;
    }
  }
}

/** The part of a picture in its middle. */
function middleOf(
  image: ImageData,
  { width, height }: { width: number; height: number },
): ImageData {
  if (image.width === width && image.height === height) return image;
  const left = Math.floor((image.width - width) / 2);
  const top = Math.floor((image.height - height) / 2);
  const middle = new ImageData(width, height);
  for (let y = 0; y < height; y++) {
    const from = ((y + top) * image.width + left) * 4;
    middle.data.set(image.data.subarray(from, from + width * 4), y * width * 4);
  }
  return middle;
}
