import { bool, float, max, positionWorld, step, uniform, vec2, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { OUTLINE, outlined } from './outline';

/**
 * One rule for whatever stands before a player or over them: it gives way.
 *
 * Seen from the camera, a piece of a leaf, a roof or a wall hides a player if
 * it is nearer than they are and higher than their knees. Round the player it
 * is left out: a clean round with one thin ring of dots at its rim, and no dark
 * outline there, so that it reads as an opening and not as a net. What is lower than their
 * knees stays, so that a hedge or a house keeps its foot and shows where it
 * stands. The same round lies about the bobber while a line is out.
 *
 * It is worked out for each pixel from where that pixel is in the world, so
 * nothing has to be looked up, sorted or told of what hides whom, and a leaf
 * costs the same as a roof. Shadows are left alone: whoever stands under a
 * leaf stands in its shade.
 */

/** How high over their feet the middle of a player is, and how high what stays may be, in metres. */
const MIDDLE = 0.95;
const STAYS = 1.05;
/** What is this much nearer the camera than the player's middle, or less, stands beside them and hides nothing. */
const BESIDE = 0.35;
/** How far round a player on the picture it is clear, in metres. */
const PLAYER = 2.15;
/** The same round a bobber, which is small and lies on the water. */
const BOBBER = 1.15;
/** How wide the ring of dots is at the rim, about two pixels, and how far beyond it no outline is drawn. */
const RIM = 0.13;
const PLAIN = 0.2;
/** Leaves within this of a player's feet are brushed aside, by so much for each metre of their height, up to a height. */
const BRUSH = { within: 1.35, by: 0.42, high: 1.3 } as const;
/** Where something is that is nowhere. */
const NOWHERE = -500;

type Bool = THREE.Node<'bool'>;
type Float = THREE.Node<'float'>;
type Vec3 = THREE.Node<'vec3'>;

const feet = uniform(new THREE.Vector3(0, NOWHERE, 0));
const bobber = uniform(new THREE.Vector3(0, NOWHERE, 0));
const toCamera = uniform(new THREE.Vector3(0, 0.53, 0.85));
/** 0 has everything whole, for pictures in which the player is not the point. */
const open = uniform(1);
/** How far it is clear round the player just now: farther between tall houses, where a small round shows no way. */
const clear = uniform(PLAYER);

/** Where the player, the camera and the bobber are, and how many times as wide as usual the round is. Call every frame. */
export function giveWayTo(
  player: THREE.Vector3,
  camera: THREE.Camera,
  float?: THREE.Vector3 | undefined,
  isOpen = true,
  wide = 1,
): void {
  feet.value.copy(player);
  toCamera.value.setFromMatrixColumn(camera.matrixWorld, 2);
  if (float) bobber.value.copy(float);
  else bobber.value.y = NOWHERE;
  open.value = isOpen ? 1 : 0;
  clear.value = PLAYER * wide;
}

/**
 * How far outside an opening a pixel of a surface is, in metres on the picture. What stands
 * beside or behind the middle of it, or under `stays`, hides nothing and is far outside.
 */
export function outside(at: Vec3, reach: number | Float, middle = MIDDLE, stays = STAYS): Float {
  const from = positionWorld.sub(vec3(at).add(vec3(0, middle, 0)));
  const along = from.dot(vec3(toCamera));
  const aside = from.sub(vec3(toCamera).mul(along)).length();
  const hides = along.greaterThan(BESIDE).and(from.y.greaterThan(stays - middle));
  return hides.select(aside.sub(reach), float(99)) as unknown as Float;
}

/** Which pixels are left beside an edge they are so far outside of: all, or in the ring at its rim every second. */
export function leftAt(far: Float, rim: number | Float = RIM): Bool {
  const left = step(0, far).mul(0.5).add(step(rim, far).mul(0.5));
  return left.greaterThan(bayerThreshold()) as unknown as Bool;
}

/** What gives way, and what has already: has it cut at an edge, with no dark line along it. Its shadow stays whole. */
export function opensAt<M extends THREE.NodeMaterial>(
  material: M,
  far: Float,
  rim: number | Float = RIM,
): M {
  material.maskNode = leftAt(far, rim);
  material.maskShadowNode = bool(true);
  outlined(
    material,
    step(far, max(rim, RIM).add(PLAIN))
      .mul(OUTLINE.none - OUTLINE.dark)
      .add(1),
  );
  return material;
}

/** How far outside the rounds about the player and the bobber a pixel is. */
const rounds = (): Float =>
  outside(feet as unknown as Vec3, clear as unknown as Float)
    .min(outside(bobber as unknown as Vec3, BOBBER, 0, 0.3))
    .add(float(1).sub(open).mul(99)) as unknown as Float;

/** Which pixels of a surface are drawn. For `maskNode` of whatever may stand before a player. */
export const givesWay = (): Bool => leftAt(rounds());

/** Has a material give way, and keep its shadow whole. `also`: how far outside another opening it is. */
export function giveWay<M extends THREE.NodeMaterial>(material: M, also?: Float): M {
  return opensAt(material, (also ? rounds().min(also) : rounds()) as unknown as Float);
}

/** How far outside an opening of `reach` metres about the player a pixel is. For `also` of `giveWay`. */
export const aboutPlayer = (reach: Float): Float => outside(feet as unknown as Vec3, reach);

/** An opening of one's own about the player, so wide and no wider: 0 has it shut. */
export function opensRound<M extends THREE.NodeMaterial>(material: M, reach: Float): M {
  return opensAt(material, outside(feet as unknown as Vec3, reach.sub(RIM + PLAIN), MIDDLE, STAYS));
}

/**
 * How far a leaf is brushed aside by a player who walks through its plant,
 * which stands at `base`. To be added to where the leaf is.
 */
export function brushed(base: Vec3, height: THREE.Node<'float'>): Vec3 {
  const away = base.xz.sub(vec3(feet).xz);
  const far = away.length().max(0.08);
  const near = float(1).sub(far.div(BRUSH.within)).clamp(0, 1);
  const level = base.y.sub(vec3(feet).y).abs().lessThan(1).select(float(1), float(0));
  const by = near
    .mul(height.clamp(0, BRUSH.high))
    .mul(BRUSH.by)
    .mul(level)
    .mul(height.lessThan(BRUSH.high * 2).select(float(1), float(0)));
  const way = away.div(far);
  return vec3(way.x.mul(by), by.mul(-0.35), way.y.mul(by));
}

/** Steps a great roof opens and shuts in, and seconds from the one to the other. */
const ROOF_STEPS = 9;
const ROOF_SECONDS = 0.55;
/** What is left of an open roof: its rim, from this share of the way out. */
const ROOF_RIM = 0.95;

/** A roof wider than the picture: an oval round its middle, and how high it lies over the sea. */
export interface GreatRoofShape {
  x: number;
  z: number;
  halfX: number;
  halfZ: number;
  y: number;
}

/**
 * A roof so wide that a round about the player would only be a hole in it. All
 * of it opens while they are under it, or behind where it would hide them, from
 * its middle outwards, and its rim is left to say that it is there.
 */
export class GreatRoof {
  readonly material: THREE.NodeMaterial;
  private readonly opened = uniform(0);
  private share = 0;

  constructor(
    material: THREE.NodeMaterial,
    private readonly shape: GreatRoofShape,
  ) {
    const { x, z, halfX, halfZ } = shape;
    const out = positionWorld.xz.sub(vec2(x, z)).div(vec2(halfX, halfZ)).length();
    // In metres, near enough: what is open of it, and nothing at all while it is shut.
    const edge = this.opened.mul(ROOF_RIM);
    const far = out.sub(edge).mul(Math.min(halfX, halfZ));
    const isShut = float(1).sub(step(0.001, this.opened));
    this.material = giveWay(material, far.add(isShut.mul(99)) as unknown as Float);
  }

  /** How far open it is, from 0 to 1. */
  get isOpen(): number {
    return this.share;
  }

  /** Call every frame, with where the player and the camera are. */
  update(delta: number, player: THREE.Vector3, camera: THREE.Camera): void {
    const { x, z, halfX, halfZ, y } = this.shape;
    const e = camera.matrixWorld.elements;
    // The spot of the roof that lies before the player, as the camera sees it.
    const up = Math.max(0, y - player.y) / Math.max(0.1, e[9] ?? 0.53);
    const covers = [0, up].some(
      (far) =>
        Math.hypot(
          (player.x + (e[8] ?? 0) * far - x) / (halfX + 1.5),
          (player.z + (e[10] ?? 0) * far - z) / (halfZ + 1.5),
        ) < 1,
    );
    const step = delta / ROOF_SECONDS;
    this.share = Math.min(1, Math.max(0, this.share + (covers ? step : -step)));
    this.opened.value = Math.ceil(this.share * ROOF_STEPS) / ROOF_STEPS;
  }
}
