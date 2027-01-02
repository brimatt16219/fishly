import {
  type AuraInk,
  GEAR_AURA_SHAPES,
  type GearAura,
  type GearAuraShape,
  type Trail,
} from '@fishly/content';
import {
  float,
  instancedDynamicBufferAttribute,
  mix,
  step as stepNode,
  texture,
  uv,
  vec2,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { PIXELS_PER_METRE } from '../../render/CameraRig';
import { glows } from '../../render/glow';
import { bayerThreshold } from '../dither';
import { snapAlong } from '../Sparks';
import { AURA_CLOCK, layerMotes, scatter } from './motes';
import { AURA_PICTURE, auraShapeIndex, auraStrip } from './shapes';

/** The most pictures drawn at once, over everybody's auras. */
export const MOST_MOTES = 420;
/** How brightly they show in the picture of what glows. Less than sparks: they are always there. */
const GLOW = 0.35;
/** Metres before and behind the thing that what goes round it is drawn. */
const APART = 0.45;
/** The same for what lies on the ground: enough not to sink into it. */
const GROUND_NEARER = 0.25;
/** Pixels kept clear round the player's own bobber. */
const CLEAR = 9;
/** Pixels past the edge of the picture an aura is still drawn. */
const MARGIN = 40;
/** Metres from the middle of the picture up to which an aura is whole, and half of it. */
const NEAR = 13;
const FAR = 24;
/** So many auras are whole, the nearest first, and so many more half. The rest show a third. */
const WHOLE = 5;
const HALF = 12;

/** Puts a spot of the thing into `out`: `along` it, to its `side` and so many metres `over` it. */
export type AuraPlace = (along: number, side: number, over: number, out: THREE.Vector3) => void;

/** Whoever or whatever has an aura on. Set `aura` and `shown` whenever they change. */
export interface AuraHolder {
  aura: GearAura | undefined;
  shown: boolean;
  /** What it is on. During a boss's fight only rods keep any, and little of it. */
  readonly on: 'rod' | 'clothes' | 'boat' | 'water';
  /** The player's own is always whole. */
  readonly own: boolean;
}

interface Held extends AuraHolder {
  place: AuraPlace;
  seed: number;
  /** For this frame. */
  distance: number;
}

/** One picture that says a gift of the rod is at work (`packages/content/src/giftSigns.ts`). */
interface Sign {
  shape: GearAuraShape;
  ink: AuraInk;
  place: () => THREE.Vector3;
  began: number;
}
/** Steps it stands, pixels over its place as it comes and as it goes, and how far its sparks fly. */
const SIGN = { stands: 18, from: 8, up: 5, flash: 2, sparks: 6, flies: 7 };
/** What the picture of a sign lies on, so that it can be read before snow, sails and lamps. */
const SIGN_FLASH: AuraInk = [0xffffff, 0xffffff];
const SIGN_BACK: AuraInk = [0x1c2438, 0x1c2438];

/** What flies with a cast, or stands up round a fish as it comes out: over in a moment. */
interface Flourish {
  aura: GearAura;
  kind: 'cast' | 'rise';
  from: THREE.Vector3;
  to: THREE.Vector3;
  began: number;
  seed: number;
  own: boolean;
}
const FLOURISH = {
  /** Pictures at power 1, and more for each step over it. */
  count: 5,
  more: 4,
  /** Steps the line takes to fly over, and that each picture then hangs in the air. */
  flies: 6,
  hangs: 11,
  /** Metres the way of a cast stands up in the middle. */
  arc: 1.6,
  /** Pixels round the water, and up from it, as a fish comes out. */
  round: 13,
  up: 26,
};

/** A picture that somebody left behind them on the ground. */
interface Dropped {
  trail: Trail;
  at: THREE.Vector3;
  began: number;
  seed: number;
  own: boolean;
}
/** The most of them at once, over everybody: the oldest makes room. */
const MOST_DROPPED = 120;

/**
 * How much of an aura is drawn, 0 to 1: less for each step of quality, farther off, and
 * with more of them about. `rank` counts from the nearest, at 0.
 */
export function auraShare(options: {
  own: boolean;
  quality: number;
  distance: number;
  rank: number;
}): number {
  const { own, quality, distance, rank } = options;
  if (own) return quality;
  if (distance > FAR * 1.6) return 0;
  const far = distance <= NEAR ? 1 : distance <= FAR ? 0.6 : 0.3;
  const crowd = rank < WHOLE ? 1 : rank < HALF ? 0.5 : 0.3;
  return quality * Math.min(far, crowd);
}

/**
 * The auras of rods, clothes and boats, everybody's in one drawing. Like the sparks
 * they lie on the picture's own pixels, step twelve times a second and thin out by a
 * pattern. Only a picture: nothing in the game depends on them.
 */
export class GearAuras {
  readonly mesh: THREE.InstancedMesh;
  /** The share of pictures drawn at this quality, 0 to 1. */
  share = 1;
  /** Slow, for whoever asked for less flashing, and with nothing that flies about. */
  calm = false;
  /** In a boss's fight or at a great fish, where only marks may be seen on the ground. */
  hushed = false;
  /** Where the player's own bobber lies, if it does. No picture is drawn over it. */
  bobber: THREE.Vector3 | undefined;

  private readonly holders = new Set<Held>();
  private readonly near: Held[] = [];
  private readonly flourishes: Flourish[] = [];
  private readonly dropped: Dropped[] = [];
  private sign: Sign | undefined;
  /** Per picture: which it is, and how much is left of it. */
  private readonly looks = new Float32Array(MOST_MOTES * 2);
  private readonly mains = new Float32Array(MOST_MOTES * 3);
  private readonly seconds = new Float32Array(MOST_MOTES * 3);
  private readonly attributes: THREE.InstancedBufferAttribute[];
  private readonly colors = new Map<number, THREE.Color>();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly toward = new THREE.Vector3();
  private readonly spot = new THREE.Vector3();
  private readonly middle = new THREE.Vector3();
  private phase = { across: 0.5, up: 0.5 };
  private half = { across: 200, up: 200 };
  private clock = 0;
  private count = 0;
  private seeds = 0;

  constructor() {
    const strip = auraStrip();
    const pictures = new THREE.DataTexture(strip.data, strip.width, strip.height);
    pictures.magFilter = THREE.NearestFilter;
    pictures.minFilter = THREE.NearestFilter;
    pictures.generateMipmaps = false;
    pictures.needsUpdate = true;

    const perPicture = (array: Float32Array, size: number): THREE.InstancedBufferAttribute => {
      const attribute = new THREE.InstancedBufferAttribute(array, size);
      attribute.setUsage(THREE.DynamicDrawUsage);
      return attribute;
    };
    const looks = perPicture(this.looks, 2);
    const mains = perPicture(this.mains, 3);
    const seconds = perPicture(this.seconds, 3);
    this.attributes = [looks, mains, seconds];
    const look = instancedDynamicBufferAttribute(looks, 'vec2') as unknown as THREE.Node<'vec2'>;
    const main = instancedDynamicBufferAttribute(mains, 'vec3') as unknown as THREE.Node<'vec3'>;
    const second = instancedDynamicBufferAttribute(
      seconds,
      'vec3',
    ) as unknown as THREE.Node<'vec3'>;

    const material = new THREE.MeshBasicNodeMaterial();
    const seen = texture(
      pictures,
      vec2(uv().x.add(look.x).div(float(GEAR_AURA_SHAPES.length)), uv().y),
    );
    const color = mix(second, main, stepNode(0.5, seen.r));
    material.colorNode = color;
    material.maskNode = seen.a.mul(look.y).greaterThan(bayerThreshold());
    // As for sparks: drawn after the sea, and out of the outlines.
    material.transparent = true;
    material.depthWrite = false;
    material.fog = false;
    glows(material, color.mul(GLOW));

    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), material, MOST_MOTES);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.mesh.visible = false;
    this.mesh.count = 0;
  }

  /** How many pictures were drawn last. */
  get drawn(): number {
    return this.count;
  }

  /** Call when the low-resolution picture changes size, as `Sparks` needs too. */
  setPictureSize(width: number, height: number): void {
    this.phase = { across: width % 2 === 0 ? 0.5 : 0, up: height % 2 === 0 ? 0.5 : 0 };
    this.half = { across: width / 2 + MARGIN, up: height / 2 + MARGIN };
  }

  /** Room for one more aura. `place` is asked every frame while it is shown. */
  hold(on: AuraHolder['on'], own: boolean, place: AuraPlace): AuraHolder {
    const holder: Held = {
      aura: undefined,
      shown: true,
      on,
      own,
      place,
      seed: this.seeds++ * 31,
      distance: 0,
    };
    this.holders.add(holder);
    return holder;
  }

  letGo(holder: AuraHolder): void {
    this.holders.delete(holder as Held);
  }

  /** What a rod's aura throws: along with the line as it flies, or up round a fish that comes out. */
  flourish(
    aura: GearAura | undefined,
    kind: Flourish['kind'],
    from: THREE.Vector3,
    to: THREE.Vector3,
    own: boolean,
  ): void {
    if (!aura?.throws || this.calm || this.hushed) return;
    if (this.flourishes.length >= 8) this.flourishes.shift();
    this.flourishes.push({
      aura,
      kind,
      from: from.clone(),
      to: to.clone(),
      began: Math.floor(this.clock * AURA_CLOCK),
      seed: this.seeds++,
      own,
    });
  }

  /** A gift of the player's own rod is at work. There is never more than one sign: a new one takes its place. */
  showSign(shape: GearAuraShape, ink: AuraInk, place: () => THREE.Vector3): void {
    if (this.hushed) return;
    this.sign = { shape, ink, place, began: Math.floor(this.clock * AURA_CLOCK) };
  }

  /** Leaves a picture of a trail where somebody walked (`trails.ts`). */
  drop(trail: Trail, at: THREE.Vector3, own: boolean): void {
    if (this.hushed) return;
    // With less drawn, some of others' are left out, and never the player's own.
    if (!own && scatter(this.seeds, 3, 5) > this.share) {
      this.seeds++;
      return;
    }
    if (this.dropped.length >= MOST_DROPPED) this.dropped.shift();
    this.dropped.push({
      trail,
      at: at.clone(),
      began: this.clock * AURA_CLOCK,
      seed: this.seeds++,
      own,
    });
  }

  /** Call every frame, after everyone has moved. `focus` is what the camera looks at. */
  update(delta: number, camera: THREE.Camera, pixelsPerMetre: number, focus: THREE.Vector3): void {
    this.clock += delta;
    const step = Math.floor(this.clock * AURA_CLOCK);
    this.right.setFromMatrixColumn(camera.matrixWorld, 0);
    this.up.setFromMatrixColumn(camera.matrixWorld, 1);
    this.toward.setFromMatrixColumn(camera.matrixWorld, 2);
    this.middle.setFromMatrixPosition(camera.matrixWorld);
    this.count = 0;

    this.near.length = 0;
    for (const holder of this.holders) {
      if (!holder.aura || !holder.shown) continue;
      if (this.hushed && holder.on !== 'rod') continue;
      holder.place(0.5, 0, 0, this.spot);
      if (!this.isSeen(this.spot, pixelsPerMetre)) continue;
      holder.distance = holder.own ? -1 : Math.hypot(this.spot.x - focus.x, this.spot.z - focus.z);
      this.near.push(holder);
    }
    this.near.sort((a, b) => a.distance - b.distance);
    this.near.forEach((holder, rank) => {
      const { own, distance, aura } = holder;
      const share = auraShare({ own, quality: this.share, distance, rank });
      if (share > 0 && aura) this.drawHeld(holder, aura, share, step, pixelsPerMetre);
    });
    this.drawFlourishes(step, pixelsPerMetre);
    this.drawDropped(step, pixelsPerMetre);
    this.drawSign(step, pixelsPerMetre);

    this.mesh.count = this.count;
    this.mesh.visible = this.count > 0;
    if (this.count === 0) return;
    this.mesh.instanceMatrix.needsUpdate = true;
    for (const attribute of this.attributes) attribute.needsUpdate = true;
  }

  private drawHeld(
    holder: Held,
    aura: GearAura,
    share: number,
    step: number,
    pixelsPerMetre: number,
  ): void {
    // From farther up, at the helm, what goes round a thing goes nearer round it.
    const reach = Math.min(1, pixelsPerMetre / PIXELS_PER_METRE);
    const layers = this.hushed ? aura.layers.slice(0, 1) : aura.layers;
    layers.forEach((layer, index) => {
      const options = {
        step,
        seed: holder.seed + index * 7,
        share: this.hushed ? share * 0.5 : share,
        calm: this.calm,
      };
      layerMotes(layer, options, (mote) => {
        holder.place(mote.along, mote.side, mote.over, this.spot);
        // Rings lie level, whichever way the camera looks: before is towards it.
        this.draw(
          this.spot,
          mote.dx * reach,
          mote.dy * reach,
          mote.behind ? -APART : APART,
          mote.shape,
          mote.ink,
          mote.left,
          pixelsPerMetre,
        );
      });
    });
  }

  /** They fade by growing smaller, from one shape of theirs to the next, and never by dots. */
  private drawDropped(step: number, pixelsPerMetre: number): void {
    if (this.hushed) this.dropped.length = 0;
    for (let i = this.dropped.length - 1; i >= 0; i--) {
      const { trail, at, began, seed } = this.dropped[i] as Dropped;
      const life = Math.max(0, step - began) / (trail.seconds * AURA_CLOCK);
      if (life >= 1) {
        this.dropped.splice(i, 1);
        continue;
      }
      if (!this.isSeen(at, pixelsPerMetre)) continue;
      const { shapes, inks, rise } = trail;
      const shape = shapes[Math.floor(life * shapes.length)] ?? 'dot';
      const ink = inks[seed % inks.length] ?? [0xffffff, 0xffffff];
      // Just over the ground, and before nothing: whoever stands there covers it.
      const up = 1 + Math.round(this.calm ? 0 : rise * life);
      this.draw(at, 0, up, GROUND_NEARER, shape, ink, 1, pixelsPerMetre);
    }
  }

  /** Up from the tip of the rod, with a few dots that fly off it. Without them for whoever asked for less. */
  private drawSign(step: number, pixelsPerMetre: number): void {
    const { sign } = this;
    if (!sign) return;
    const age = step - sign.began;
    if (age > SIGN.stands || this.hushed) {
      this.sign = undefined;
      return;
    }
    const spot = sign.place();
    const life = age / SIGN.stands;
    const up = SIGN.from + (this.calm ? 0 : Math.round(SIGN.up * Math.min(1, life * 2)));
    // A flash, and out of it the mark.
    const isFlash = age < SIGN.flash && !this.calm;
    if (isFlash) this.draw(spot, 0, up, APART, 'bigStar', SIGN_FLASH, 1, pixelsPerMetre);
    else {
      this.draw(spot, 0, up, APART, 'moon', SIGN_BACK, 1, pixelsPerMetre);
      this.draw(spot, 0, up, APART, sign.shape, sign.ink, 1, pixelsPerMetre);
    }
    if (this.calm || age > SIGN.flies) return;
    const out = 5 + age;
    for (let i = 0; i < SIGN.sparks; i++) {
      const way = (i / SIGN.sparks) * Math.PI * 2;
      const dx = Math.round(Math.cos(way) * out);
      const dy = up + Math.round(Math.sin(way) * out);
      this.draw(spot, dx, dy, APART, age < 3 ? 'plus' : 'dot', sign.ink, 1, pixelsPerMetre);
    }
  }

  private drawFlourishes(step: number, pixelsPerMetre: number): void {
    const { flies, hangs, arc, round, up } = FLOURISH;
    for (let f = this.flourishes.length - 1; f >= 0; f--) {
      const one = this.flourishes[f];
      if (!one) continue;
      const throws = one.aura.throws;
      const age = step - one.began;
      if (!throws || age > flies + hangs) {
        this.flourishes.splice(f, 1);
        continue;
      }
      const all = FLOURISH.count + FLOURISH.more * (one.aura.power - 1);
      const count = Math.max(2, Math.round(all * (one.own ? this.share : this.share * 0.6)));
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const since = one.kind === 'cast' ? age - Math.round(t * flies) : age;
        if (since < 0 || since > hangs) continue;
        const life = since / (hangs + 1);
        const shape = throws.shapes[i % throws.shapes.length] ?? 'dot';
        const ink = throws.inks[i % throws.inks.length] ?? [0xffffff, 0xffffff];
        let dx = 0;
        let dy = 0;
        if (one.kind === 'cast') {
          this.spot.lerpVectors(one.from, one.to, t);
          this.spot.y += Math.sin(t * Math.PI) * arc;
          dx = (scatter(one.seed, i, 1) * 2 - 1) * 3;
          dy = -life * 5;
        } else {
          this.spot.copy(one.to);
          const angle = t * Math.PI * 2 + life * 1.5;
          dx = Math.cos(angle) * round * (0.6 + life * 0.6);
          dy = Math.sin(angle) * round * 0.35 + life * up * (0.6 + scatter(one.seed, i, 2) * 0.4);
        }
        this.draw(
          this.spot,
          dx,
          dy,
          APART,
          shape,
          ink,
          Math.min(1, (1 - life) * 2.5),
          pixelsPerMetre,
        );
      }
    }
  }

  /** Whether a spot is on the picture, or so near its edge that its aura may be. */
  private isSeen(spot: THREE.Vector3, pixelsPerMetre: number): boolean {
    const x = (spot.dot(this.right) - this.middle.dot(this.right)) * pixelsPerMetre;
    const y = (spot.dot(this.up) - this.middle.dot(this.up)) * pixelsPerMetre;
    return Math.abs(x) < this.half.across && Math.abs(y) < this.half.up;
  }

  private draw(
    spot: THREE.Vector3,
    dx: number,
    dy: number,
    nearer: number,
    shape: GearAuraShape,
    ink: AuraInk,
    left: number,
    pixelsPerMetre: number,
  ): void {
    if (this.count >= MOST_MOTES) return;
    const { right, up, toward, phase, bobber } = this;
    const across = snapAlong(spot.dot(right) + dx / pixelsPerMetre, pixelsPerMetre, phase.across);
    const upward = snapAlong(spot.dot(up) + dy / pixelsPerMetre, pixelsPerMetre, phase.up);
    if (bobber) {
      const clear = CLEAR / pixelsPerMetre;
      const offX = Math.abs(across - bobber.dot(right));
      if (offX < clear && Math.abs(upward - bobber.dot(up)) < clear) return;
    }
    const along = spot.dot(toward) + nearer;
    const size = AURA_PICTURE / pixelsPerMetre;
    const i = this.count++;
    // Every picture faces the camera alike, so its matrix is written straight down.
    const matrix = this.mesh.instanceMatrix.array;
    const m = i * 16;
    matrix[m] = right.x * size;
    matrix[m + 1] = right.y * size;
    matrix[m + 2] = right.z * size;
    matrix[m + 3] = 0;
    matrix[m + 4] = up.x * size;
    matrix[m + 5] = up.y * size;
    matrix[m + 6] = up.z * size;
    matrix[m + 7] = 0;
    matrix[m + 8] = toward.x * size;
    matrix[m + 9] = toward.y * size;
    matrix[m + 10] = toward.z * size;
    matrix[m + 11] = 0;
    matrix[m + 12] = right.x * across + up.x * upward + toward.x * along;
    matrix[m + 13] = right.y * across + up.y * upward + toward.y * along;
    matrix[m + 14] = right.z * across + up.z * upward + toward.z * along;
    matrix[m + 15] = 1;
    this.looks[i * 2] = auraShapeIndex(shape);
    this.looks[i * 2 + 1] = left;
    this.colorOf(ink[0]).toArray(this.mains, i * 3);
    this.colorOf(ink[1]).toArray(this.seconds, i * 3);
  }

  private colorOf(hex: number): THREE.Color {
    let color = this.colors.get(hex);
    if (!color) {
      color = new THREE.Color(hex);
      this.colors.set(hex, color);
    }
    return color;
  }
}
