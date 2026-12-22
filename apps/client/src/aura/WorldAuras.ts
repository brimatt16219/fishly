import { texture, uv, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { snapAlong } from '../effects/Sparks';
import type { FishDesign } from '../fish/design';
import { bodySection } from '../fish/shape';
import { PIXELS_PER_METRE } from '../render/CameraRig';
import { glows } from '../render/glow';
import { AURA_STEPS } from './AuraPicture';
import { type AuraBody, bodyOfFish } from './body';
import { type Aura, AuraPainter } from './painter';

/** Size of a world aura's pictures, in game pixels. Even, so its edges fall on pixel edges. */
const WIDTH = 88;
const HEIGHT = 80;
/** How far behind and before the fish its two halves stand, in metres. */
const APART = 0.7;
/** How brightly an aura shows in the picture of what glows. */
const GLOW = 0.55;
/** The camera looks down at a fish held side on, which flattens it a little. */
const FLATTENED = 0.85;
/** The pool of light on the ground under the greatest auras. */
const POOL_RADIUS = 1.7;
const POOL_LIFT = 0.04;

/** One aura in the world. Move `at` with the fish and `feet` with whoever holds it. */
export interface HeldAura {
  readonly at: THREE.Vector3;
  readonly feet: THREE.Vector3;
}

interface Half {
  pixels: Uint8ClampedArray;
  picture: THREE.DataTexture;
  material: THREE.MeshBasicNodeMaterial;
  mesh: THREE.Mesh;
}

interface Live extends HeldAura {
  aura: Aura;
  body: AuraBody;
  painter: AuraPainter;
  halves: [back: Half, front: Half];
  pool?: { mesh: THREE.Mesh; material: THREE.MeshBasicNodeMaterial };
  drawn: number;
}

/**
 * The auras of fish held up in the world, by anyone. Each is two flat
 * pictures that face the camera, one behind the fish and one before it, lined
 * up with the picture's own pixels, so an aura is as crisp as the rest of the
 * world. The greatest also light the ground at the holder's feet.
 */
export class WorldAuras {
  readonly group = new THREE.Group();
  /** Slower lightning and flashes, for players who ask for less flashing. */
  calm = false;
  private readonly live = new Set<Live>();
  private readonly plane = new THREE.PlaneGeometry(1, 1);
  private readonly disc = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly toward = new THREE.Vector3();
  private readonly placed = new THREE.Vector3();
  private phase = { across: 0, up: 0 };
  private seconds = 0;
  private pixelsPerMetre = PIXELS_PER_METRE;

  /** Call when the low-resolution picture changes size, as `Sparks` needs too. */
  setPictureSize(width: number, height: number): void {
    // An even picture has a pixel's edge at its middle, as this one's halves do.
    this.phase = { across: width % 2 === 0 ? 0 : 0.5, up: height % 2 === 0 ? 0 : 0.5 };
  }

  /** How many are shown. */
  get count(): number {
    return [...this.live].filter(({ halves }) => halves[0].mesh.visible).length;
  }

  /** Puts an aura round a fish drawn `scale` times its size. */
  add(aura: Aura, design: FishDesign, scale: number): HeldAura {
    const whole = 1 + design.tail.length;
    const perMetre = scale * this.pixelsPerMetre;
    const body = bodyOfFish(WIDTH, HEIGHT, design.length * whole * perMetre, (t) => {
      const along = t * whole;
      if (along <= 1) {
        const { top, bottom } = bodySection(design, along);
        return { top: top * perMetre * FLATTENED, bottom: bottom * perMetre * FLATTENED };
      }
      const spread =
        (design.tail.spread * design.length * perMetre * (along - 1)) / design.tail.length;
      return { top: spread * FLATTENED, bottom: spread * FLATTENED };
    });
    const painter = new AuraPainter(WIDTH, HEIGHT);
    const live: Live = {
      aura,
      body,
      painter,
      halves: [this.half(painter.back, 1), this.half(painter.front, 3)],
      at: new THREE.Vector3(),
      feet: new THREE.Vector3(),
      drawn: -1,
    };
    for (const half of live.halves) this.group.add(half.mesh);
    if (aura.power === 3) {
      const haze = aura.layers.find((layer) => layer.kind === 'haze');
      const color = new THREE.Color(haze?.colors[1] ?? 0xffffff);
      const away = uv().sub(0.5).length().mul(2);
      const material = new THREE.MeshBasicNodeMaterial({ color, transparent: true });
      // Two flat rings of light, not a smooth fade.
      material.opacityNode = away.lessThan(0.6).select(0.42, 0.22);
      material.blending = THREE.AdditiveBlending;
      material.depthWrite = false;
      material.fog = false;
      const mesh = new THREE.Mesh(this.disc, material);
      mesh.renderOrder = 1;
      this.group.add(mesh);
      live.pool = { mesh, material };
    }
    this.live.add(live);
    return live;
  }

  /** Shows or hides an aura without giving it up. */
  show(aura: HeldAura, shown: boolean): void {
    const live = aura as Live;
    for (const { mesh } of live.halves) mesh.visible = shown;
    if (live.pool) live.pool.mesh.visible = shown;
  }

  remove(aura: HeldAura | undefined): void {
    const live = aura as Live | undefined;
    if (!live || !this.live.delete(live)) return;
    for (const half of live.halves) {
      this.group.remove(half.mesh);
      half.picture.dispose();
      half.material.dispose();
    }
    if (live.pool) {
      this.group.remove(live.pool.mesh);
      live.pool.material.dispose();
    }
  }

  /** Call every frame, after everyone has moved. `delta` is 0 while a moment holds still. */
  update(delta: number, camera: THREE.Camera, pixelsPerMetre: number): void {
    this.seconds += delta;
    this.pixelsPerMetre = pixelsPerMetre;
    if (this.live.size === 0) return;
    const step = Math.floor(this.seconds * AURA_STEPS);
    this.right.setFromMatrixColumn(camera.matrixWorld, 0);
    this.up.setFromMatrixColumn(camera.matrixWorld, 1);
    this.toward.setFromMatrixColumn(camera.matrixWorld, 2);
    for (const live of this.live) {
      if (!live.halves[0].mesh.visible) continue;
      if (step !== live.drawn) {
        live.drawn = step;
        live.painter.paint(live.aura, live.body, step, this.calm);
        for (const half of live.halves) {
          (half.picture.image.data as Uint8Array).set(half.pixels);
          half.picture.needsUpdate = true;
        }
      }
      this.placed
        .copy(this.right)
        .multiplyScalar(snapAlong(live.at.dot(this.right), pixelsPerMetre, this.phase.across))
        .addScaledVector(this.up, snapAlong(live.at.dot(this.up), pixelsPerMetre, this.phase.up))
        .addScaledVector(this.toward, live.at.dot(this.toward));
      live.halves.forEach(({ mesh }, index) => {
        mesh.position.copy(this.placed).addScaledVector(this.toward, index === 0 ? -APART : APART);
        mesh.quaternion.copy(camera.quaternion);
        mesh.scale.set(WIDTH / pixelsPerMetre, HEIGHT / pixelsPerMetre, 1);
      });
      if (live.pool) {
        live.pool.mesh.position.copy(live.feet);
        live.pool.mesh.position.y += POOL_LIFT;
        const size = POOL_RADIUS * (1 + 0.06 * Math.round(Math.sin(step * 0.28) * 2));
        live.pool.mesh.scale.set(size, 1, size);
      }
    }
  }

  private half(pixels: Uint8ClampedArray, order: number): Half {
    const picture = new THREE.DataTexture(new Uint8Array(WIDTH * HEIGHT * 4), WIDTH, HEIGHT);
    picture.colorSpace = THREE.SRGBColorSpace;
    picture.magFilter = THREE.NearestFilter;
    picture.minFilter = THREE.NearestFilter;
    picture.generateMipmaps = false;
    picture.needsUpdate = true;
    const material = new THREE.MeshBasicNodeMaterial({ transparent: true });
    // The painter's first row is the top; a texture's is the bottom.
    const seen = texture(picture, uv().flipY());
    material.colorNode = vec3(seen.rgb);
    material.opacityNode = seen.a;
    material.alphaTest = 0.02;
    // Kept out of the depth picture, so no outline is drawn round it.
    material.depthWrite = false;
    material.fog = false;
    glows(material, seen.rgb.mul(seen.a).mul(GLOW));
    const mesh = new THREE.Mesh(this.plane, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    return { pixels, picture, material, mesh };
  }
}
