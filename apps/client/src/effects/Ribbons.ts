import { vertexColor } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { glows } from '../render/glow';
import { overlay } from '../render/light';

/** The most ribbons at once, and the places each remembers. */
export const MOST_RIBBONS = 8;
export const JOINTS = 12;
/** A ribbon's place is written down again once its head has moved so far, in metres. */
const APART = 0.06;

/** How a ribbon looks: pale at its head, deep at its tail. */
export interface RibbonLook {
  colors: readonly [number, number, number];
  /** Width at its head, in pixels of the picture. */
  wide: number;
  /** Seconds until a place is forgotten: how long it is behind something that moves. */
  lasts: number;
}

export const WHIP: RibbonLook = { colors: [0xffffff, 0xcfe4ea, 0x8fb4c4], wide: 2, lasts: 0.2 };
export const DIVE: RibbonLook = { colors: [0xffffff, 0xbfe6f2, 0x6fb0cc], wide: 3, lasts: 0.3 };
export const LEAP: RibbonLook = { colors: [0xffffff, 0xa8e4ee, 0x4f9fbe], wide: 3, lasts: 0.4 };

/** How wide a ribbon is where it has got to a share of its age, in whole pixels, and nothing at its end. */
export const widthAt = (age: number, wide: number): number =>
  age >= 1 ? 0 : Math.max(1, Math.round(wide * (1 - age)));

/** Which of its three colours it has there: flat bands, the palest of them the shortest. */
export const bandAt = (age: number): 0 | 1 | 2 => (age < 0.25 ? 0 : age < 0.6 ? 1 : 2);

/** Three tones out of one: nearly white, itself, and a deeper one. */
export function tonesOf(color: THREE.ColorRepresentation): [number, number, number] {
  const own = new THREE.Color(color);
  const pale = own.clone().lerp(new THREE.Color(0xffffff), 0.7);
  return [pale.getHex(), own.getHex(), own.clone().multiplyScalar(0.5).getHex()];
}

interface Joint {
  at: THREE.Vector3;
  born: number;
}
interface Ribbon {
  look: RibbonLook;
  joints: Joint[];
  colors: THREE.Color[];
}

/** Corners of one piece of a ribbon, from one place to the next. */
const CORNERS = 4;

/**
 * Short ribbons behind what moves fast: a strip through the last places of it, in three flat
 * tones, that goes by growing narrower. For moments, not for whatever moves. All of them are
 * one mesh. `trail` says where one's head is, in every frame that it goes on.
 */
export class Ribbons {
  readonly mesh: THREE.Mesh;
  private readonly live = new Map<string, Ribbon>();
  private readonly spots = new Float32Array(MOST_RIBBONS * JOINTS * CORNERS * 3);
  private readonly tones = new Float32Array(MOST_RIBBONS * JOINTS * CORNERS * 3);
  private readonly geometry = new THREE.BufferGeometry();
  private readonly toCamera = new THREE.Vector3();
  private readonly way = new THREE.Vector3();
  private seconds = 0;

  constructor() {
    const attribute = (numbers: Float32Array): THREE.BufferAttribute =>
      new THREE.BufferAttribute(numbers, 3).setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('position', attribute(this.spots));
    this.geometry.setAttribute('color', attribute(this.tones));
    const index: number[] = [];
    for (let i = 0; i < MOST_RIBBONS * JOINTS; i++) {
      const at = i * CORNERS;
      index.push(at, at + 1, at + 2, at + 1, at + 3, at + 2);
    }
    this.geometry.setIndex(index);
    this.geometry.setDrawRange(0, 0);
    const material = overlay({ side: THREE.DoubleSide });
    material.fog = false;
    material.colorNode = vertexColor().rgb;
    glows(material, vertexColor().rgb.mul(0.3));
    this.mesh = new THREE.Mesh(this.geometry, material);
    this.mesh.name = 'ribbons';
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
    this.mesh.raycast = () => {};
  }

  /** How many there are now. */
  get alive(): number {
    return this.live.size;
  }

  /** The head of a ribbon is here now. The first call begins it; it goes by itself after the last. */
  trail(key: string, at: THREE.Vector3, look: RibbonLook): void {
    let ribbon = this.live.get(key);
    if (!ribbon) {
      if (this.live.size >= MOST_RIBBONS) return;
      ribbon = { look, joints: [], colors: look.colors.map((color) => new THREE.Color(color)) };
      this.live.set(key, ribbon);
    }
    const [head] = ribbon.joints;
    if (head && head.at.distanceTo(at) < APART) return;
    // The oldest place is used again for the newest.
    const spare = ribbon.joints.length >= JOINTS ? ribbon.joints.pop() : undefined;
    const joint = spare ?? { at: new THREE.Vector3(), born: 0 };
    joint.at.copy(at);
    joint.born = this.seconds;
    ribbon.joints.unshift(joint);
  }

  /** Call every frame, after the heads have been told. */
  update(delta: number, camera: THREE.Camera, pixelsPerMetre: number): void {
    this.seconds += delta;
    let pieces = 0;
    if (this.live.size > 0) this.toCamera.setFromMatrixColumn(camera.matrixWorld, 2);
    for (const [key, { look, joints, colors }] of this.live) {
      const ageOf = (joint: Joint): number => (this.seconds - joint.born) / look.lasts;
      while (joints.length > 0 && ageOf(joints.at(-1) as Joint) >= 1) joints.pop();
      if (joints.length === 0) {
        this.live.delete(key);
        continue;
      }
      for (let i = 0; i + 1 < joints.length; i++) {
        const [from, to] = [joints[i] as Joint, joints[i + 1] as Joint];
        // Across it, as the camera sees it.
        this.way.subVectors(from.at, to.at).cross(this.toCamera);
        if (this.way.lengthSq() < 1e-8) continue;
        this.way.normalize().divideScalar(pixelsPerMetre * 2);
        const color = colors[bandAt((ageOf(from) + ageOf(to)) / 2)] as THREE.Color;
        this.put(pieces, 0, from.at, widthAt(ageOf(from), look.wide), color);
        this.put(pieces, 2, to.at, widthAt(ageOf(to), look.wide), color);
        pieces++;
      }
    }
    this.geometry.setDrawRange(0, pieces * 6);
    this.mesh.visible = pieces > 0;
    if (pieces === 0) return;
    for (const name of ['position', 'color']) {
      (this.geometry.getAttribute(name) as THREE.BufferAttribute).needsUpdate = true;
    }
  }

  private put(
    piece: number,
    corner: number,
    at: THREE.Vector3,
    wide: number,
    c: THREE.Color,
  ): void {
    const { x, y, z } = this.way;
    for (const side of [0, 1]) {
      const by = side === 0 ? wide : -wide;
      const to = (piece * CORNERS + corner + side) * 3;
      this.spots.set([at.x + x * by, at.y + y * by, at.z + z * by], to);
      this.tones.set([c.r, c.g, c.b], to);
    }
  }
}
