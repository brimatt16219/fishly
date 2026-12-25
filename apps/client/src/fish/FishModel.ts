import type { FishVariant } from '@fishly/shared';
import {
  abs,
  attribute,
  float,
  floor,
  fract,
  mix,
  positionLocal,
  select,
  sin,
  step,
  time,
  uniform,
  vec3,
  vertexColor,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { glows } from '../render/glow';
import { faceted, ToonMaterial, toon } from '../render/toon';
import { buildFish } from './build';
import type { FishDesign } from './design';
import { SideView } from './SideView';
import { eyeSpots, Spine, wholeLength } from './shape';
import { type Dressed, dress, isUpsideDown, shaped } from './variant';

/** How brightly glowing patches shine, and how far that rises and falls. */
const PATCH_GLOW = 0.7;
const PATCH_BREATH = 0.3;
/** How strongly mother-of-pearl colours show over the skin. */
const SHIMMER_STRENGTH = 0.55;
/** In a portrait, how solid the gaps of a see-through fish are drawn. */
const SEEN_THROUGH_IN_PORTRAIT = 0.6;

const IRIS_COLOR = 0xf2ead0;
/** The dark part of an eye in shares of its size: a pupil, or the line under the lid of one that is shut. */
const OPEN_PUPIL = { tall: 0.55, long: 0.55, down: 0, ahead: 0.08 };
const SHUT_LINE = { tall: 0.3, long: 1.15, down: 0.35, ahead: 0 };
/** How far a wing beats up and down, as a share of what a tail swings. */
const FLAP = 1.6;

/** An eyelid is as the skin round it: the paint over that place, if there is any. */
function lidColour(design: FishDesign, dressed: Dressed): number {
  const at = design.eyesAt?.along ?? 0;
  const band = design.marks?.find(
    ({ from, to, rows: [first, last] = [0, 4] }) =>
      at >= from && at < to && first <= 1 && last >= 1,
  );
  return band ? dressed.paint(band.color) : dressed.colors.side;
}

/**
 * One fish built from a design. It faces along +Z with its centre at the
 * origin. The same model is used in the world and for its portrait.
 */
export class FishModel {
  readonly root = new THREE.Group();
  /** Width, height and length of the whole fish, fins included, in metres. */
  readonly size = new THREE.Vector3();
  /** Middle of the whole fish, measured from `root`. */
  readonly centre = new THREE.Vector3();

  /** Where its mouth is, measured from `root`, standing straight. */
  readonly nose = new THREE.Vector3();

  /** Holds all of it, turned about its own length for a fish that leans. */
  private readonly leaning = new THREE.Group();
  /** How far its head is tipped up as it is built, in radians: a jellyfish's top is its nose. */
  readonly rise: number;
  private readonly swimPhase = uniform(0);
  private readonly swimAmount = uniform(0);
  private readonly shine = uniform(-1);
  private readonly material: ToonMaterial;
  private readonly geometry: THREE.BufferGeometry;
  /** For eyes that are lit. */
  private readonly lamp: ToonMaterial | undefined;

  readonly design: FishDesign;
  private readonly upsideDown: boolean;

  constructor(
    plain: FishDesign,
    /** What is special about it. A plain fish has nothing here. */
    readonly variant: FishVariant = {},
    /** True for a fish in the world, whose light should glow. Not for portraits. */
    inWorld = false,
  ) {
    const design = shaped(plain, variant);
    this.design = design;
    this.upsideDown = isUpsideDown(variant);
    const dressed = dress(design, variant);
    const palette = dressed.colors;
    const spine = new Spine(design);
    const zAt = (t: number): number => design.length * (0.5 - t);
    const surface = buildFish(design, dressed, spine);
    this.nose.set(...spine.place([0, 0, zAt(0)]));
    if (this.upsideDown) this.nose.y *= -1;
    this.rise = -spine.tilt(0);
    this.geometry = surface.toGeometry();

    // --- Material: swims by bending, and shows what its variant does with light ---
    this.material = new ToonMaterial({ side: THREE.DoubleSide });
    this.material.vertexColors = true;
    // How each corner moves, worked out as the fish was built: 0 at the nose, 1 at
    // the tip of the tail, its share of the swing, and its share of a wing's beat.
    // Read as numbers, not written into the shader, so all species share one.
    const motion = attribute<'vec3'>('motion', 'vec3');
    const whole = uniform(wholeLength(design));
    const along = motion.x;
    const swing = sin(this.swimPhase.sub(along.mul(3)))
      .mul(this.swimAmount)
      .mul(whole);
    const beat = sin(this.swimPhase.mul(0.5)).mul(this.swimAmount).mul(whole).mul(FLAP);
    this.material.positionNode = positionLocal.add(
      vec3(swing.mul(motion.y), beat.mul(motion.z), 0),
    );
    const slanted = along.add(positionLocal.y.div(whole).mul(0.6));
    // Every fish has the same shader, with what its variant lacks turned off by
    // numbers: a shader of its own would have to be built at the moment of the
    // reveal, and the picture would stop for it.
    // A band of light runs down a Shiny one.
    const band = step(abs(slanted.sub(this.shine)), 0.05);
    const sheen = vec3(1, 0.98, 0.88)
      .mul(band)
      .mul(uniform(variant.shiny ? 0.85 : 0));
    // Glowing patches rise and fall in four steps, as a lamp breathes, never a smooth fade.
    const breath = floor(sin(time.mul(2.2)).mul(0.5).add(0.5).mul(3.99)).div(3);
    const patchLight = vertexColor()
      .rgb.mul(attribute<'float'>('lit', 'float'))
      .mul(breath.mul(PATCH_BREATH).add(PATCH_GLOW));
    const { glow } = dressed;
    const wholeGlow = new THREE.Color(glow?.color ?? 0).multiplyScalar(glow?.strength ?? 0);
    const light = sheen.add(patchLight).add(uniform(wholeGlow).rgb);
    this.material.emissiveNode = light;
    if (inWorld) glows(this.material, light);
    // Mother of pearl: three colours in turn, sliding slowly along the body in hard-edged bands.
    const [first, second, third] = (dressed.shimmer ?? [0xffffff, 0xffffff, 0xffffff]).map(
      (paint) => uniform(new THREE.Color(paint)).rgb,
    ) as [THREE.Node<'vec3'>, THREE.Node<'vec3'>, THREE.Node<'vec3'>];
    const turn = floor(fract(slanted.mul(2.2).sub(time.mul(0.12))).mul(3));
    const pearl = select(turn.lessThan(1), first, select(turn.lessThan(2), second, third));
    this.material.colorNode = mix(vec3(1), pearl, uniform(dressed.shimmer ? SHIMMER_STRENGTH : 0));
    if (dressed.seeThrough > 0) {
      this.material.transparent = true;
      if (inWorld) {
        // A few pixels long out here, where a pattern of gaps only looks like
        // noise: the world shows evenly through it, inside a whole outline.
        this.material.opacity = 1 - dressed.seeThrough;
      } else {
        // A portrait has nothing behind it: what is see-through is marked by its
        // solidness, and `finishSprite` gives all of it one flat strength.
        this.material.blending = THREE.NoBlending;
        this.material.opacityNode = float(SEEN_THROUGH_IN_PORTRAIT);
      }
    }
    const body = new THREE.Mesh(this.geometry, this.material);
    body.castShadow = true;
    this.leaning.add(body);
    this.root.add(this.leaning);

    // --- Eyes ---
    const eyeSize = design.eye * design.length * design.depth;
    const shut = design.eyesAt?.shut === true;
    const lid = shut ? SHUT_LINE : OPEN_PUPIL;
    const iris = faceted(new THREE.BoxGeometry(eyeSize * 0.5, eyeSize, eyeSize));
    const pupil = faceted(
      new THREE.BoxGeometry(eyeSize * 0.5, eyeSize * lid.tall, eyeSize * lid.long),
    );
    let lamp: ToonMaterial | undefined;
    if (dressed.eye !== undefined) {
      const light = uniform(new THREE.Color(dressed.eye)).rgb;
      lamp = new ToonMaterial({ color: dressed.eye });
      lamp.emissiveNode = light;
      if (inWorld) glows(lamp, light);
      this.lamp = lamp;
    }
    for (const { at, side } of eyeSpots(design)) {
      const [x, y, z] = at;
      const white = new THREE.Mesh(
        iris,
        lamp ?? toon(shut ? lidColour(design, dressed) : IRIS_COLOR),
      );
      white.position.set(...spine.place(at));
      // A lit eye is light all through, with no pupil.
      const dark = new THREE.Mesh(pupil, lamp ?? toon(palette.eye));
      dark.position.set(
        ...spine.place([
          x + side * eyeSize * 0.12,
          y - eyeSize * lid.down,
          z + eyeSize * lid.ahead,
        ]),
      );
      for (const part of [white, dark]) part.rotation.x = spine.tilt(0.5 - z / design.length);
      this.leaning.add(white, dark);
    }
    this.leanToward(1);
  }

  /**
   * Leans a fish whose back is worth seeing, such as a ray, towards whoever
   * looks from its left (1, as portraits do) or its right (-1), or stands it
   * straight (0). Other fish have no lean. One whose face is worth seeing, such
   * as a crab, is turned the same way, and a flatfish shows the side its eyes are on.
   */
  leanToward(side: 1 | -1 | 0): void {
    const lean = ((this.design.lean ?? 0) * Math.PI) / 180;
    const turn = ((this.design.turn ?? 0) * Math.PI) / 180;
    const over = this.upsideDown ? Math.PI : 0;
    this.leaning.rotation.set(0, side * turn, over - side * lean, 'ZYX');
    this.leaning.scale.x = this.design.eyesAt?.oneSide && side < 0 ? -1 : 1;
    this.leaning.updateMatrix();
    const box = new THREE.Box3();
    if (this.geometry.boundingBox) {
      if (lean === 0 && turn === 0 && over === 0) box.copy(this.geometry.boundingBox);
      else {
        const corner = new THREE.Vector3();
        const corners = this.geometry.getAttribute('position');
        for (let i = 0; i < corners.count; i++) {
          box.expandByPoint(
            corner.fromBufferAttribute(corners, i).applyMatrix4(this.leaning.matrix),
          );
        }
      }
    }
    box.getSize(this.size);
    box.getCenter(this.centre);
  }

  /** Its outline from the side as it leans now, for an aura to be drawn round. */
  sideView(): SideView {
    return new SideView(this.geometry, this.leaning.matrix);
  }

  /**
   * Bends the body like a swimming fish. `phase` runs on with time, in
   * radians; `amount` is how far the tail swings as a share of its length.
   */
  setSwim(phase: number, amount: number): void {
    this.swimPhase.value = phase;
    this.swimAmount.value = amount;
  }

  /**
   * For a Shiny fish. Where the band of light is: 0 at the nose, 1 at the tail.
   * A value well outside that range hides it.
   */
  setShine(position: number): void {
    this.shine.value = position;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.lamp?.dispose();
  }
}
