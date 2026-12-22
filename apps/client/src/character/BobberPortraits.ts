import * as THREE from 'three/webgpu';
import { captureSprite, portraitTarget, studioLights } from '../fish/capture';
import { PALETTE } from '../models/palette';
import type { Bobbers } from './Bobbers';

/** Pixels across and down a bobber's picture. */
export const BOBBER_PICTURE = 24;
/** The narrowest picture that can be read back; the bobber is drawn in its middle. */
const DRAWN = 64;
/** Pixels to a metre: the tallest and the widest bobber both just fit. */
const PIXELS_PER_METRE = 32;

/** Small still pictures of the bobbers, for the shop and the bag. Each is drawn once. */
export class BobberPortraits {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera();
  private readonly target = portraitTarget(DRAWN, DRAWN);
  private readonly kept = new Map<string, Promise<ImageData>>();
  /** Lamp glass, always lit. The world's own also writes glow, which only the world's picture has room for. */
  private readonly lit = new THREE.MeshBasicNodeMaterial({ color: PALETTE.windowLit });
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly renderer: THREE.WebGPURenderer,
    private readonly bobbers: Bobbers,
  ) {
    this.scene.add(...studioLights());
    const half = DRAWN / 2 / PIXELS_PER_METRE;
    Object.assign(this.camera, { left: -half, right: half, top: half, bottom: -half });
    Object.assign(this.camera, { near: 0.1, far: 20 });
    this.camera.updateProjectionMatrix();
    this.camera.position.set(3, 4, 8.5);
    this.camera.lookAt(0, 0, 0);
  }

  get(id: string): Promise<ImageData> {
    let found = this.kept.get(id);
    if (!found) {
      found = this.queue.then(() => this.draw(id));
      this.queue = found.catch(() => undefined);
      this.kept.set(id, found);
    }
    return found;
  }

  private async draw(id: string): Promise<ImageData> {
    const { object } = this.bobbers.make(id);
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if ((child.material as THREE.NodeMaterial).mrtNode) child.material = this.lit;
    });
    const middle = new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());
    object.position.sub(middle);
    this.scene.add(object);
    try {
      const { data } = await captureSprite(this.renderer, this.scene, this.camera, this.target);
      return cropMiddle(data, DRAWN, BOBBER_PICTURE);
    } finally {
      this.scene.remove(object);
    }
  }
}

/** The middle `size` by `size` pixels of a square picture `from` pixels across. */
function cropMiddle(data: Uint8ClampedArray, from: number, size: number): ImageData {
  const out = new Uint8ClampedArray(size * size * 4);
  const edge = (from - size) / 2;
  for (let y = 0; y < size; y++) {
    const start = ((y + edge) * from + edge) * 4;
    out.set(data.subarray(start, start + size * 4), y * size * 4);
  }
  return new ImageData(out, size, size);
}
