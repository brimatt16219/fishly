import { bool, float, positionWorld, uniform, vec2, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';

/**
 * One rule for whatever stands before a player or over them: it gives way.
 *
 * Seen from the camera, a piece of a leaf, a roof or a wall hides a player if
 * it is nearer than they are and higher than their knees. Round the player it
 * is left out, whole pixels at a time: nothing of it in the middle, then a ring
 * of dots that thickens in steps, then all of it. What is lower than their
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
/** Round a player: clear within so many metres on the picture, and whole again from so many. */
const PLAYER = { clear: 1.75, whole: 3.1 } as const;
/** The same round a bobber, which is small and lies on the water. */
const BOBBER = { clear: 0.8, whole: 1.9 } as const;
/** The dots thicken in so many steps. */
const STEPS = 4;
/** Leaves within this of a player's feet are brushed aside, by so much for each metre of their height, up to a height. */
const BRUSH = { within: 1.35, by: 0.42, high: 1.3 } as const;
/** Where something is that is nowhere. */
const NOWHERE = -500;

type Bool = THREE.Node<'bool'>;
type Vec3 = THREE.Node<'vec3'>;

const feet = uniform(new THREE.Vector3(0, NOWHERE, 0));
const bobber = uniform(new THREE.Vector3(0, NOWHERE, 0));
const toCamera = uniform(new THREE.Vector3(0, 0.53, 0.85));
/** 0 has everything whole, for pictures in which the player is not the point. */
const open = uniform(1);

/** Where the player, the camera and the bobber are. Call every frame. */
export function giveWayTo(
  player: THREE.Vector3,
  camera: THREE.Camera,
  float?: THREE.Vector3 | undefined,
  isOpen = true,
): void {
  feet.value.copy(player);
  toCamera.value.setFromMatrixColumn(camera.matrixWorld, 2);
  if (float) bobber.value.copy(float);
  else bobber.value.y = NOWHERE;
  open.value = isOpen ? 1 : 0;
}

/** How much is left of a pixel beside one of the two rounds, from 0 to 1 in steps. */
function left(
  at: THREE.Node<'vec3'>,
  middle: number,
  stays: number,
  { clear, whole }: { clear: number; whole: number },
): THREE.Node<'float'> {
  const from = positionWorld.sub(vec3(at).add(vec3(0, middle, 0)));
  const along = from.dot(vec3(toCamera));
  const aside = from.sub(vec3(toCamera).mul(along)).length();
  const share = aside
    .sub(clear)
    .div(whole - clear)
    .mul(STEPS)
    .ceil()
    .div(STEPS)
    .clamp(0, 1);
  const hides = along.greaterThan(BESIDE).and(from.y.greaterThan(stays - middle));
  return hides.select(share, float(1));
}

/** Which pixels of a surface are drawn. For `maskNode` of whatever may stand before a player. */
export function givesWay(): Bool {
  const both = left(feet as unknown as Vec3, MIDDLE, STAYS, PLAYER).min(
    left(bobber as unknown as Vec3, 0, 0.3, BOBBER),
  );
  return both.max(float(1).sub(open)).greaterThan(bayerThreshold()) as unknown as Bool;
}

/** Has a material give way, and keep its shadow whole. */
export function giveWay<M extends THREE.NodeMaterial>(material: M, also?: Bool): M {
  material.maskNode = also ? givesWay().and(also) : givesWay();
  material.maskShadowNode = bool(true);
  return material;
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
const ROOF_STEPS = 6;
const ROOF_SECONDS = 0.55;
/** What is left of an open roof: a rim of dots, so thick, from this share of the way out. */
const RIM = { from: 0.93, left: 0.34 } as const;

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
 * of it opens while they are under it, or behind where it would hide them, by
 * dots that thin out in steps, and its rim is left to say that it is there.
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
    const least = out.greaterThan(RIM.from).select(float(RIM.left), float(0));
    const whole = float(1).sub(this.opened).max(least);
    this.material = giveWay(material, whole.greaterThan(bayerThreshold()) as unknown as Bool);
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
