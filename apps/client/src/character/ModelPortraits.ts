import * as THREE from 'three/webgpu';
import { captureSprite, portraitTarget, studioLights } from '../fish/capture';
import { PALETTE } from '../models/palette';

/** The narrowest picture that can be read back; the model is drawn in its middle. */
const DRAWN = 64;

export interface PortraitShape {
  /** Pixels across and down the finished picture, each at most 64 and even. */
  width: number;
  height: number;
  /** Pixels to a metre, or `fit` to fill the picture whatever the model's size. */
  scale: number | 'fit';
  /** Where the camera looks from. */
  from: readonly [x: number, y: number, z: number];
  /** The height that is in the middle of the picture, in metres. Without it the middle of the model is. */
  middle?: number;
}

/** A bobber's picture. At this scale the tallest and the widest of them both just fit. */
export const BOBBER_PICTURE: PortraitShape = {
  width: 24,
  height: 24,
  scale: 32,
  from: [3, 4, 8.5],
};
/** A rod's picture, the tip to the top right. */
export const ROD_PICTURE: PortraitShape = {
  width: 40,
  height: 40,
  scale: 'fit',
  from: [-9, 1, 2],
};
/** A boat's picture, bow to the right. Each fills it: a bathtub beside a galleon could not be seen. */
export const BOAT_PICTURE: PortraitShape = {
  width: 40,
  height: 40,
  scale: 'fit',
  from: [-7, 4.2, 4],
};
/** A tank decoration's picture. Each fills it. */
export const DECOR_PICTURE: PortraitShape = {
  width: 28,
  height: 28,
  scale: 'fit',
  from: [3, 4, 8],
};

/** A trap's or a net's. Each fills it. */
export const TRAP_PICTURE: PortraitShape = { ...DECOR_PICTURE, from: [4, 5, 8] };

/** Whatever a quest gives, as small as a line of words is high. */
export const PRIZE_PICTURE: PortraitShape = {
  width: 24,
  height: 24,
  scale: 'fit',
  from: [-7, 3, 5],
};

/** Somebody in gear against cold, storm or depth, from the front and a little above. */
export const GEAR_PICTURE: PortraitShape = {
  width: 24,
  height: 40,
  scale: 'fit',
  from: [3, 3.2, 8],
};

/** Small still pictures of models, for the shop and the bag. Each is drawn once. */
export class ModelPortraits {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera();
  private readonly target = portraitTarget(DRAWN, DRAWN);
  private readonly kept = new Map<string, Promise<ImageData>>();
  /** Lamp glass, always lit. The world's own also writes glow, which only the world's picture has room for. */
  private readonly lit = new THREE.MeshBasicNodeMaterial({ color: PALETTE.windowLit });
  /** A flame, or the tip of a glowing plant, in the colour it is painted. */
  private readonly flame = new THREE.MeshBasicNodeMaterial({ vertexColors: true });
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly renderer: THREE.WebGPURenderer,
    private readonly make: (id: string) => THREE.Object3D,
    private readonly shape: PortraitShape,
  ) {
    this.scene.add(...studioLights());
    Object.assign(this.camera, { near: 0.1, far: 120 });
    // Any distance does: there is no perspective.
    this.camera.position.set(...shape.from).setLength(50);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateMatrixWorld();
  }

  /** The picture of a model. `key` is what it is kept under, where several ids give the same. */
  get(id: string, key = id): Promise<ImageData> {
    let found = this.kept.get(key);
    if (!found) {
      found = this.queue.then(() => this.draw(id));
      this.queue = found.catch(() => undefined);
      this.kept.set(key, found);
    }
    return found;
  }

  private async draw(id: string): Promise<ImageData> {
    const object = this.make(id);
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if (!(child.material as THREE.NodeMaterial).mrtNode) return;
      child.material = child.name === 'flame' || child.name === 'glow' ? this.flame : this.lit;
    });
    this.scene.add(object);
    try {
      const perMetre = this.frame(object);
      const half = DRAWN / 2 / perMetre;
      Object.assign(this.camera, { left: -half, right: half, top: half, bottom: -half });
      this.camera.updateProjectionMatrix();
      const { data } = await captureSprite(this.renderer, this.scene, this.camera, this.target);
      return cropMiddle(data, DRAWN, this.shape.width, this.shape.height);
    } finally {
      this.scene.remove(object);
      // For whoever is made for one picture and has shapes of their own to throw away.
      (object.userData.done as (() => void) | undefined)?.();
    }
  }

  /** Puts the model's middle in the picture's, and gives how many pixels a metre takes. */
  private frame(object: THREE.Object3D): number {
    const { width, height, scale, middle: high } = this.shape;
    object.updateMatrixWorld(true);
    if (high !== undefined && scale !== 'fit') {
      // The camera looks at the middle of the world.
      object.position.y -= high;
      return scale;
    }
    const seen = new THREE.Box3();
    const point = new THREE.Vector3();
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const position = child.geometry.getAttribute('position');
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i).applyMatrix4(child.matrixWorld);
        seen.expandByPoint(point.applyMatrix4(this.camera.matrixWorldInverse));
      }
    });
    const size = seen.getSize(new THREE.Vector3());
    const middle = seen.getCenter(point);
    // Moved across the camera's view only, so its depth stays as it was.
    object.position.add(
      new THREE.Vector3(-middle.x, -middle.y, 0).applyQuaternion(this.camera.quaternion),
    );
    // Two pixels are kept clear all round, for the outline.
    return scale === 'fit' ? Math.min((width - 4) / size.x, (height - 4) / size.y) : scale;
  }
}

/** The middle of a square picture `from` pixels across. */
function cropMiddle(
  data: Uint8ClampedArray,
  from: number,
  width: number,
  height: number,
): ImageData {
  const out = new Uint8ClampedArray(width * height * 4);
  const top = (from - height) / 2;
  const left = (from - width) / 2;
  for (let y = 0; y < height; y++) {
    const start = ((y + top) * from + left) * 4;
    out.set(data.subarray(start, start + width * 4), y * width * 4);
  }
  return new ImageData(out, width, height);
}
