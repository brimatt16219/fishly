import type { Corner } from '@fishly/content';
import {
  abs,
  float,
  floor,
  fract,
  length,
  mix,
  mx_noise_float,
  positionWorld,
  screenUV,
  sin,
  step,
  texture,
  uniform,
  uniformArray,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { PIXELS_PER_METRE } from '../render/CameraRig';
import { glows } from '../render/glow';
import { inSteps } from '../render/light';
import { settledView, TURN_SLIDES } from '../render/settledView';
import type { Rgb } from '../sky/dayCycle';
import { CLOUDS_SIZE, paintClouds } from './clouds';
import type { MirroredSky } from './skyColors';

type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;
type Vec3Node = THREE.Node<'vec3'>;

const MOST_RINGS = 12;
/** Metres a second at which a ring runs out, and how long a whole one lasts. */
const RING_SPEED = 1.1;
const RING_SECONDS = 2.4;
/** Clouds go by this much more slowly than what stands on the ground, for they are far off. */
const CLOUDS_FOLLOW = 0.5;
/** Pixels a second that they drift, in still air and more in wind. */
const DRIFTS = 1.6;
/** Bands of sky from its edge to its height, and dots only where one gives way to the next. */
const BANDS = 7;
const STAR_CELL = 11;
const DISC = 8;
/** Things in the water are a little paler than out of it. */
const MIRRORED_LIGHT = 0.92;
const RAIN_SPACING = 0.75;
/** The rainbow, from the outside in, in the order water turns it to. */
const BOW = [0x9a7be0, 0x5a9af0, 0x5ad0a0, 0xf0e070, 0xf8a860, 0xf07080] as const;

export interface MirrorWeather {
  /** The share of the sky under cloud, 0 to 1. */
  cover: number;
  rain: number;
  wind: number;
  rainbow: number;
  aurora: number;
}

/**
 * The water of Skyglass Flats: a mirror, and the sky in it.
 *
 * What it shows is worked out pixel by pixel in the small picture, never in
 * between: bands of sky set into each other by a pattern of dots, clouds that
 * drift by whole pixels, stars, the sun and the moon. Those lie infinitely far
 * off, so they keep their place on the screen as the player walks, as the moon in
 * a puddle does; the clouds follow at half the pace. As the camera turns all of it
 * goes by sideways, and as it comes nearer all of it grows from the middle. What stands in the water is
 * mirrored from the picture that the sea uses, which here is taken from the height
 * of this water. Only rings on the water move any of it, by a whole pixel.
 */
export class Mirror {
  readonly mesh: THREE.Mesh;

  private readonly low = uniform(new THREE.Color());
  private readonly middle = uniform(new THREE.Color());
  private readonly high = uniform(new THREE.Color());
  private readonly lit = uniform(new THREE.Color());
  private readonly cloud = uniform(new THREE.Color());
  private readonly shade = uniform(new THREE.Color());
  private readonly disc = uniform(new THREE.Color());
  private readonly discThere = uniform(1);
  private readonly discAt = uniform(new THREE.Vector2());
  private readonly moon = uniform(0);
  private readonly stars = uniform(0);
  private readonly cover = uniform(0.4);
  private readonly rain = uniform(0);
  private readonly ruffle = uniform(0);
  private readonly rainbow = uniform(0);
  private readonly aurora = uniform(0);
  /** How much of what is mirrored is there: none without a picture of it. */
  private readonly shows = uniform(0);
  private readonly seconds = uniform(0);
  /** The small picture, and the same at the usual view, by which the sky is measured. */
  private readonly size = uniform(new THREE.Vector2(1, 1));
  private readonly usual = uniform(new THREE.Vector2(1, 1));
  /** How many pixels one of the sky covers when the camera has come close by whole times. */
  private readonly coarse = uniform(1);
  /** How far the sky has gone by, in whole pixels: what repeats, and the one place of the sun. */
  private readonly passed = uniform(0);
  private readonly bearing = uniform(0);
  /** Where the picture of the clouds lies, in whole pixels. */
  private readonly slid = uniform(new THREE.Vector2());
  /** Each is where it is, when it began, and how far it goes against a whole one. */
  private readonly rings = uniformArray(
    Array.from({ length: MOST_RINGS }, () => new THREE.Vector4(0, 0, -1000, 1)),
  );
  private nextRing = 0;
  private drifted = 0;

  constructor(
    /** Its edge, or those of all the waters that lie at one height. */
    outline: readonly Corner[] | readonly (readonly Corner[])[],
    place: { x: number; y: number; z: number },
    pictures: { color: THREE.Texture; glow: THREE.Texture },
    /** What is left of the sky's three colours in it: deep water keeps little of them. */
    private readonly keeps: Rgb = [1, 1, 1],
  ) {
    const outlines = (typeof outline[0]?.[0] === 'number' ? [outline] : outline) as Corner[][];
    const geometry = new THREE.ShapeGeometry(
      outlines.map((one) => new THREE.Shape(one.map(([x, z]) => new THREE.Vector2(x, z)))),
    );
    // The outline is written across x and z, and laid flat with its face up.
    geometry.rotateX(Math.PI / 2);
    const material = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    // Counted as see-through, so that it is drawn over the sea and has no outline of its own.
    material.transparent = true;
    const { color, glow } = this.build(pictures);
    material.colorNode = color;
    glows(material, glow);
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.set(place.x, place.y, place.z);
    this.mesh.name = 'skyglass';
  }

  /** Starts a ring at a spot. `share` is how far it goes, against that of a bobber. */
  ring(x: number, z: number, share = 1): void {
    (this.rings.array[this.nextRing] as THREE.Vector4).set(x, z, this.seconds.value, share);
    this.nextRing = (this.nextRing + 1) % MOST_RINGS;
  }

  update(
    { delta, seconds, magnified }: { delta: number; seconds: number; magnified: number },
    sky: MirroredSky,
    { across, isMoon }: { across: number; isMoon: boolean },
    weather: MirrorWeather,
    picture: { width: number; height: number; mirrored: boolean; nearer: number },
  ): void {
    this.seconds.value = seconds;
    this.size.value.set(picture.width, picture.height);
    this.shows.value = picture.mirrored ? 1 : 0;
    // Under a whole sky of cloud the colour goes out of it, and no sun or star shows.
    const dull = Math.max(0, Math.min(1, (weather.cover - 0.62) / 0.3));
    const set = (target: THREE.Color, [r, g, b]: Rgb): void => {
      const grey = (r * 0.3 + g * 0.55 + b * 0.15) * 0.86;
      const to = (value: number, tint: number) => value + (grey * tint - value) * dull * 0.8;
      const [red, green, blue] = this.keeps;
      target.setRGB(to(r, 0.96) * red, to(g, 1) * green, to(b, 1.06) * blue, THREE.SRGBColorSpace);
    };
    set(this.low.value, sky.low);
    set(this.middle.value, sky.middle);
    set(this.high.value, sky.high);
    set(this.lit.value, sky.lit);
    set(this.cloud.value, sky.cloud);
    set(this.shade.value, sky.shade);
    this.disc.value.setRGB(...sky.disc, THREE.SRGBColorSpace);
    this.discThere.value = sky.discThere * (dull > 0.5 ? 0 : 1);
    this.moon.value = isMoon ? 1 : 0;
    this.stars.value = sky.stars * (1 - dull);
    this.cover.value = 0.16 + weather.cover * 0.84;
    this.rain.value = weather.rain;
    this.ruffle.value = Math.max(0, Math.min(1, (weather.wind - 0.5) * 2));
    this.rainbow.value = weather.rainbow;
    this.aurora.value = weather.aurora * sky.stars;

    // Low in the picture's upper half as it rises and sets, and higher between: nearer the player.
    const width = picture.width * picture.nearer;
    const height = picture.height * picture.nearer;
    this.usual.value.set(width, height);
    this.coarse.value = magnified;
    this.discAt.value.set(
      Math.round(width * (0.5 + (across - 0.5) * 0.62)),
      Math.round(height * (0.16 + Math.sin(Math.min(1, across) * Math.PI) * 0.14)),
    );
    const slides = TURN_SLIDES * PIXELS_PER_METRE;
    this.passed.value = Math.round(settledView.turned * slides);
    this.bearing.value = Math.round(settledView.bearing * slides);
    this.drifted += delta * DRIFTS * (0.6 + weather.wind * 2);
    const { middle } = settledView;
    this.slid.value.set(
      Math.round(middle.x * PIXELS_PER_METRE * CLOUDS_FOLLOW + this.drifted),
      Math.round(-middle.y * PIXELS_PER_METRE * CLOUDS_FOLLOW),
    );
  }

  private build(pictures: { color: THREE.Texture; glow: THREE.Texture }): {
    color: Vec3Node;
    glow: Vec3Node;
  } {
    const t = this.seconds;
    const xz = positionWorld.xz;

    // --- Rings ---
    let ring: FloatNode = float(0);
    for (let i = 0; i < MOST_RINGS; i++) {
      const one = this.rings.element(i) as unknown as THREE.Node<'vec4'>;
      const age = t.sub(one.z);
      const whole = one.w.mul(RING_SECONDS);
      const left = float(1).sub(age.div(whole));
      const off = abs(length(xz.sub(one.xy)).sub(age.mul(RING_SPEED)));
      const width = left.mul(0.06).add(0.035);
      ring = ring.max(step(off, width).mul(step(0, age)).mul(step(0, left)));
    }
    const square = xz.div(RAIN_SPACING);
    const corner = floor(square);
    const chance = (at: Vec2Node, salt: number): FloatNode =>
      fract(sin(at.x.mul(12.9898).add(at.y.mul(78.233)).add(salt)).mul(43758.5453));
    const life = fract(t.mul(1.3).add(chance(corner, 0)));
    const drop = square
      .sub(corner)
      .sub(vec2(chance(corner, 3.1), chance(corner, 7.7)).mul(0.4).add(0.3))
      .mul(RAIN_SPACING);
    const raining = step(abs(length(drop).sub(life.mul(0.26))), 0.036)
      .mul(step(chance(corner, 11.3), this.rain))
      .mul(step(0.05, life));

    // --- The pixel of the sky ---
    // A ring moves what it crosses down by a pixel; a strong wind moves whole rows aside.
    const plain = floor(screenUV.mul(this.size));
    const gust = mx_noise_float(vec3(plain.x.mul(0.02), plain.y.mul(0.35), t.mul(0.8)));
    const aside = floor(gust.mul(this.ruffle).mul(3).add(0.5));
    const moved = plain.add(vec2(aside, ring.mul(2)));
    // Counted from the middle of the picture, which is what a camera that comes nearer keeps.
    const pixel = floor(moved.sub(floor(this.size.div(2))).div(this.coarse)).add(
      floor(this.usual.div(2)),
    );
    const down = pixel.y.div(this.usual.y).clamp(0, 1);
    /** The same pixel in what has gone by as the camera turned: all the sky, and the one sun. */
    const passed = pixel.sub(vec2(this.passed, 0));
    const once = pixel.sub(vec2(this.bearing, 0));
    // Far out lies the sky's edge, and at one's feet its height: three colours, set into each other.
    const level = floor(down.mul(BANDS).add(bayerThreshold().sub(0.5).mul(0.45)).add(0.5)).div(
      BANDS,
    );
    const upper = mix(this.low, this.middle, level.mul(2).clamp(0, 1));
    let color: Vec3Node = mix(upper, this.high, level.mul(2).sub(1).clamp(0, 1)) as Vec3Node;

    // --- Stars ---
    const cell = floor(passed.div(STAR_CELL));
    const inCell = passed.sub(cell.mul(STAR_CELL));
    const at = floor(vec2(chance(cell, 1.7), chance(cell, 5.3)).mul(STAR_CELL - 2)).add(1);
    const away = abs(inCell.sub(at));
    const bright = chance(cell, 9.1);
    const blinks = step(0.12, fract(t.mul(0.09).add(chance(cell, 2.9))));
    const point = step(away.x.add(away.y), 0.5);
    const plus = step(away.x.add(away.y), 1.5).mul(step(0.93, bright));
    const star = point
      .max(plus)
      .mul(step(0.45, bright))
      .mul(blinks)
      .mul(step(bright.oneMinus(), this.stars.mul(0.6)));
    color = mix(color, mix(this.lit, vec3(1, 1, 0.94), step(0.7, bright)), star) as Vec3Node;

    // --- The northern lights ---
    const wave = mx_noise_float(vec3(passed.x.mul(0.018), t.mul(0.06), 2)).mul(26);
    const fall = fract(pixel.y.add(wave).div(76));
    // Rays stand in it, and in places it is not lit at all, or it would be a stripe from side to side.
    const rays = mx_noise_float(vec3(passed.x.mul(0.11), t.mul(0.16), 7))
      .mul(0.8)
      .add(0.95);
    const where = mx_noise_float(vec3(passed.x.mul(0.012), pixel.y.div(76).floor(), t.mul(0.04)));
    const curtain = inSteps(
      float(1)
        .sub(fall.mul(1.5))
        .mul(rays)
        .mul(where.mul(2.2).add(0.65).clamp(0, 1))
        .mul(this.aurora)
        .clamp(0, 1),
      3,
    );
    const green = mix(vec3(0.2, 0.85, 0.6), vec3(0.5, 0.36, 0.9), step(0.3, fall));
    color = mix(color, green, curtain.mul(0.6)) as Vec3Node;

    // --- The sun or the moon ---
    const fromDisc = once.sub(this.discAt);
    const far = length(fromDisc);
    const inDisc = step(far, DISC + 0.4).mul(this.discThere);
    // A few grey seas, for the moon alone.
    const seas = step(length(fromDisc.sub(vec2(-2, -2))), 2.3)
      .max(step(length(fromDisc.sub(vec2(3, 1))), 1.6))
      .max(step(length(fromDisc.sub(vec2(-1, 4))), 1.3));
    const face = this.disc.mul(float(1).sub(seas.mul(this.moon).mul(0.16)));
    const halo = step(far, DISC + 5)
      .mul(0.42)
      .mul(this.discThere);
    color = mix(color, this.disc, halo.mul(0.4)) as Vec3Node;
    color = mix(color, face, inDisc) as Vec3Node;

    // --- Clouds ---
    const clouds = texture(cloudTexture()).sample(
      passed.add(this.slid).add(0.5).div(CLOUDS_SIZE),
    ) as unknown as THREE.Node<'vec4'>;
    const inCloud = step(float(1.001).sub(this.cover), clouds.x);
    const tone = clouds.y.mul(255);
    const cloud = mix(mix(this.lit, this.cloud, step(0.5, tone)), this.shade, step(1.5, tone));
    color = mix(color, cloud, inCloud) as Vec3Node;

    // --- The rainbow, which water turns over ---
    const bowAt = length(once.sub(vec2(this.usual.x.mul(0.62), this.usual.y.mul(-0.35))));
    const band = bowAt.sub(this.usual.y.mul(0.98)).div(3);
    BOW.forEach((hex, index) => {
      const { r, g, b } = new THREE.Color(hex);
      const within = step(index, band)
        .mul(step(band, index + 1))
        .mul(this.rainbow);
      color = mix(color, vec3(r, g, b), within.mul(0.62)) as Vec3Node;
    });

    // --- What stands in the water ---
    // The mirrored picture is flipped left to right.
    const lookAt = vec2(float(1).sub(screenUV.x).sub(aside.div(this.size.x)), screenUV.y).add(
      vec2(0, ring.mul(2).div(this.size.y)),
    );
    const mirrored = texture(pictures.color).sample(lookAt);
    const stands = step(0.5, mirrored.a).mul(this.shows);
    color = mix(color, mirrored.rgb.mul(MIRRORED_LIGHT), stands) as Vec3Node;

    // Rings catch the light. Rain only pricks it.
    color = mix(color, this.lit, ring.mul(0.6).max(raining.mul(0.45))) as Vec3Node;

    const own = this.disc.mul(inDisc.mul(float(1).sub(inCloud)).mul(0.5));
    const twinkle = vec3(star.mul(float(1).sub(inCloud)).mul(0.35));
    const lamps = texture(pictures.glow).sample(lookAt).rgb.mul(stands);
    const glow = own.add(twinkle).mul(float(1).sub(stands)).add(lamps);
    return { color, glow: glow as Vec3Node };
  }
}

function cloudTexture(): THREE.DataTexture {
  const { there, shade } = paintClouds();
  const data = new Uint8Array(CLOUDS_SIZE * CLOUDS_SIZE * 4);
  there.forEach((value, index) => {
    data.set([value, shade[index] ?? 0, 0, 255], index * 4);
  });
  const picture = new THREE.DataTexture(data, CLOUDS_SIZE, CLOUDS_SIZE);
  picture.wrapS = THREE.RepeatWrapping;
  picture.wrapT = THREE.RepeatWrapping;
  picture.minFilter = THREE.NearestFilter;
  picture.magFilter = THREE.NearestFilter;
  picture.needsUpdate = true;
  return picture;
}
