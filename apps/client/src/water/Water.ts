import {
  abs,
  cameraFar,
  cameraNear,
  cameraViewMatrix,
  float,
  floor,
  fract,
  length,
  mix,
  mx_noise_float,
  orthographicDepthToViewZ,
  positionLocal,
  positionView,
  screenUV,
  sin,
  smoothstep,
  step,
  texture,
  uniform,
  uniformArray,
  vec2,
  vec3,
  vec4,
  viewportDepthTexture,
  viewportSharedTexture,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import type { FishShadow } from '../fish/shoal';
import { glows } from '../render/glow';
import { ToonMaterial } from '../render/toon';
import { WAVES } from './waves';

/** The width of the surface in metres, at the least, and the steps it grows in for a wider picture. */
const SIZE = 96;
const SIZE_STEP = 8;
/** How far past the picture's edge it goes: it moves in whole cells, and waves rise over it. */
const SPARE = 1.5;
const CELL = 0.5;
const MAX_RIPPLES = 8;
export const RIPPLE_SECONDS = 2.6;
export const RIPPLE_SPEED = 1.1;
/** The most fish shadows the water can draw at once. */
export const MAX_FISH_SHADOWS = 16;
/** How much darker the water is over a fish. */
const FISH_SHADOW_DARKNESS = 0.4;
/** How much of a glint's light goes into the halo round it. */
const GLINT_GLOW = 0.45;
/** The colour of the sand under the shallows, for water drawn without refraction. */
const SEA_FLOOR = 0xc9b683;
/** Fish shadows only show where the water is at least this deep, in metres. */
const FISH_SHADOW_MIN_DEPTH = 0.55;
/** How much of the sea's brightness comes from the sun and from the sky. */
const SUN_SHARE = 0.55;
const SKY_SHARE = 0.65;
/** How much of the water's colour a reflection replaces, where there is one. */
const REFLECTION_SHARE = 0.55;
/** Reflections are a little darker than the things they mirror. */
const REFLECTION_LIGHT = 0.85;
/** How far ripples push a reflection sideways, in game pixels: in still air, and the extra in a strong wind. */
const REFLECTION_WOBBLE = 0.7;
const REFLECTION_WOBBLE_WIND = 3;
/**
 * Wind breaks a reflection into streaks. Each streak shows where a drifting
 * pattern is above this level: lower shows more. In still air nearly all of
 * the reflection shows; in a strong wind about a quarter.
 */
const REFLECTION_GAPS = -0.8;
const REFLECTION_GAPS_WIND = 1.15;

/**
 * The northern lights lie in the sea as curtains one below another, this many
 * metres apart up the screen. A reflection hangs downward, so each is
 * brightest along its upper edge and thins out toward the player.
 */
const AURORA_SPACING = 7.5;
const AURORA_COLORS = { low: 0x5affa8, middle: 0x34d8c4, high: 0x9468f0 } as const;
const AURORA_LIGHT = 0.42;
const AURORA_GLOW = 0.2;

/** Metres between the rings that rain makes on the sea. */
const RAIN_RING_SPACING = 0.75;

/** What the water of a place looks like: its colours from the shore out, and how it behaves. */
export interface PlaceWater {
  shallow: number;
  mid: number;
  deep: number;
  abyss: number;
  foam: number;
  /** Metres deep at which each colour gives way to the next. */
  limits: readonly [number, number, number];
  /** The share of foam, travelling shore lines and glints there is, 0 to 1. */
  lively: number;
  /** Water that is this colour at any depth, in circles. */
  black?: number;
  pools?: readonly { x: number; z: number; radius: number }[];
}

/** The open sea, and every place without a water of its own. */
const OPEN: PlaceWater = {
  shallow: 0x7fd6c8,
  mid: 0x3fa7b0,
  deep: 0x2a7890,
  abyss: 0x1f5f7c,
  foam: 0xf4fbf6,
  limits: [0.55, 1.5, 3.2],
  lively: 1,
};
const MAX_BLACK_POOLS = 2;
/** Over how many metres black water gives way to the rest, in steps. */
const BLACK_EDGE = 1.5;

type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;

/**
 * The sea surface.
 *
 * It is drawn after everything solid, so it can look at what lies behind it:
 * how far down the seabed is decides the colour band, how clear the water is,
 * and where foam appears. All patterns are worked out from world positions, so
 * they stay put on the pixel grid as the camera moves.
 */
export class Water {
  readonly mesh: THREE.Mesh;

  /** Colours from the shoreline out to deep water. */
  readonly shallowColor = uniform(new THREE.Color(OPEN.shallow));
  readonly midColor = uniform(new THREE.Color(OPEN.mid));
  readonly deepColor = uniform(new THREE.Color(OPEN.deep));
  readonly abyssColor = uniform(new THREE.Color(OPEN.abyss));
  readonly foamColor = uniform(new THREE.Color(OPEN.foam));
  /**
   * The colour of the sky overhead. The sea mirrors the sky more than it
   * catches the sun, which keeps it blue under an orange sunset.
   */
  readonly skyGlow = uniform(new THREE.Color(0xe6f4ff));
  /** The light falling on the sea floor. The sky keeps it current. */
  readonly bottomLight = uniform(new THREE.Color(1, 1, 1));

  /** How ruffled the surface is: 0 is a mirror, 1 a strong wind. */
  readonly ruffle = uniform(0.5);
  /** How hard it rains on the sea, 0 to 1: rings where the drops land. */
  readonly rain = uniform(0);
  /** How strongly the northern lights show in the sea, 0 to 1. */
  readonly aurora = uniform(0);

  /** Metres deep at which the shallow colour gives way to the next, and that to the next. */
  private readonly limits = uniform(new THREE.Vector3(...OPEN.limits));
  /** The share of foam at the edges, lines travelling in to the shore, and glints. */
  private readonly lively = uniform(1);
  /** Water black at any depth: the colour, how much there is of it, and circles as (x, z, radius). */
  private readonly blackColor = uniform(new THREE.Color(0x000000));
  private readonly black = uniform(0);
  private readonly blackPools = uniformArray(
    Array.from({ length: MAX_BLACK_POOLS }, () => new THREE.Vector3(0, 0, -100)),
  );
  private readonly scratch = new THREE.Color();

  private readonly material = new ToonMaterial();
  private readonly surfaces = new Map<number, THREE.PlaneGeometry>();
  private refraction = true;
  private mirrored: { color: THREE.Texture; glow: THREE.Texture } | undefined;
  private readonly seconds = uniform(0);
  private readonly centre = uniform(new THREE.Vector2());
  /** How much of a metre along the view is a metre straight down. */
  private readonly viewToDepth = uniform(0.53);
  private readonly pixelSize = uniform(new THREE.Vector2(1, 1));
  private readonly ripples = uniformArray(
    Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector3(0, 0, -1000)),
  );
  private nextRipple = 0;
  /** Each fish is its position, then its direction scaled by its length. */
  private readonly fishShadows = uniformArray(
    Array.from({ length: MAX_FISH_SHADOWS }, () => new THREE.Vector4(0, 0, 0, 0)),
  );

  constructor() {
    const material = this.material;
    // Marked see-through so it is drawn after solid things and can read them.
    // It still fills its pixels completely.
    material.transparent = true;
    material.positionNode = this.buildSurface();
    this.applyColor();

    this.mesh = new THREE.Mesh(this.surface(SIZE), material);
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }

  /** Lays the surface out to this many metres from the middle of the picture. */
  setReach(metres: number): void {
    const wanted = Math.ceil(((metres + SPARE) * 2) / SIZE_STEP) * SIZE_STEP;
    this.mesh.geometry = this.surface(Math.max(SIZE, wanted));
  }

  /** The flat surface of a width, kept, as a boat's crew goes to and fro between two. */
  private surface(size: number): THREE.PlaneGeometry {
    const made = this.surfaces.get(size);
    if (made) return made;
    const geometry = new THREE.PlaneGeometry(size, size, size / CELL, size / CELL);
    geometry.rotateX(-Math.PI / 2);
    this.surfaces.set(size, geometry);
    return geometry;
  }

  /**
   * Turns refraction on or off. Without it the view through the water is not
   * bent and the bottom does not show through, which saves copying the
   * picture drawn so far.
   */
  setRefraction(on: boolean): void {
    if (on === this.refraction) return;
    this.refraction = on;
    this.applyColor();
    this.material.needsUpdate = true;
  }

  /**
   * Gives the water a picture of the world mirrored in it, or takes it away.
   * Without one the sea reflects only the colour of the sky.
   */
  setReflection(pictures: { color: THREE.Texture; glow: THREE.Texture } | undefined): void {
    if (pictures === this.mirrored) return;
    this.mirrored = pictures;
    this.applyColor();
    this.material.needsUpdate = true;
  }

  private applyColor(): void {
    const { color, glint, reflected, reflectedGlow, share, aurora } = this.buildColor();
    // A reflection is light that has already been lit once, where it came
    // from. It replaces part of the water's own colour and is not lit again.
    const own = color.mul(float(1).sub(share));
    this.material.colorNode = own.mul(SUN_SHARE);
    this.material.emissiveNode = own
      .mul(this.skyGlow)
      .mul(SKY_SHARE)
      .add(reflected.mul(share))
      .add(aurora.mul(float(1).sub(share)).mul(AURORA_LIGHT));
    // Glints sparkle by day and fade with the sky at night. A lit lantern's
    // reflection glows too.
    glows(
      this.material,
      this.skyGlow
        .mul(glint)
        .mul(GLINT_GLOW)
        .add(reflectedGlow.mul(share))
        .add(aurora.mul(AURORA_GLOW)),
    );
  }

  /** Turns the water this far into a place's own, 0 to 1, from the open sea's. */
  setPlace(place: PlaceWater | undefined, share: number): void {
    const to = place ?? OPEN;
    const blend = (target: THREE.Color, from: number, into: number): void => {
      target.set(from).lerp(this.scratch.set(into), share);
    };
    blend(this.shallowColor.value, OPEN.shallow, to.shallow);
    blend(this.midColor.value, OPEN.mid, to.mid);
    blend(this.deepColor.value, OPEN.deep, to.deep);
    blend(this.abyssColor.value, OPEN.abyss, to.abyss);
    blend(this.foamColor.value, OPEN.foam, to.foam);
    const at = (i: 0 | 1 | 2): number => OPEN.limits[i] + (to.limits[i] - OPEN.limits[i]) * share;
    this.limits.value.set(at(0), at(1), at(2));
    this.lively.value = 1 + (to.lively - 1) * share;
    this.black.value = to.pools ? share : 0;
    this.blackColor.value.set(to.black ?? 0);
    to.pools?.slice(0, MAX_BLACK_POOLS).forEach(({ x, z, radius }, i) => {
      (this.blackPools.array[i] as THREE.Vector3).set(x, z, radius);
    });
  }

  /** Tells the water how steeply the camera looks down, in radians. */
  setCameraPitch(pitch: number): void {
    this.viewToDepth.value = Math.sin(pitch);
  }

  /** Size of the low-resolution picture, for bending the view through the water. */
  setPictureSize(width: number, height: number): void {
    this.pixelSize.value.set(1 / width, 1 / height);
  }

  /** Starts a ring spreading out from a point on the surface. */
  addRipple(x: number, z: number): void {
    const ripple = this.ripples.array[this.nextRipple] as THREE.Vector3;
    ripple.set(x, z, this.seconds.value);
    this.nextRipple = (this.nextRipple + 1) % MAX_RIPPLES;
  }

  /** Sets the dark fish shapes seen under the surface. Extra ones are left out. */
  setFishShadows(fish: readonly FishShadow[]): void {
    for (let i = 0; i < MAX_FISH_SHADOWS; i++) {
      const slot = this.fishShadows.array[i] as THREE.Vector4;
      const one = fish[i];
      if (one) {
        slot.set(
          one.x,
          one.z,
          Math.sin(one.heading) * one.length,
          Math.cos(one.heading) * one.length,
        );
      } else {
        slot.set(0, 0, 0, 0);
      }
    }
  }

  /** Keeps the water under the camera. Call every frame with the game clock. */
  update(focus: THREE.Vector3, seconds: number): void {
    this.seconds.value = seconds;
    // Move in whole cells so the surface's corners always sit on the same
    // world positions and the waves do not swim when the camera moves.
    const x = Math.round(focus.x / CELL) * CELL;
    const z = Math.round(focus.z / CELL) * CELL;
    this.mesh.position.set(x, 0, z);
    this.centre.value.set(x, z);
  }

  /** World position on the sea floor plane for the point being drawn. */
  private worldXZ(): Vec2Node {
    return positionLocal.xz.add(this.centre);
  }

  private waveHeightNode(xz: Vec2Node): FloatNode {
    let height: FloatNode = float(0);
    for (const w of WAVES) {
      const k = (Math.PI * 2) / w.wavelength;
      const along = xz.x.mul(w.directionX).add(xz.y.mul(w.directionZ));
      height = height.add(sin(along.sub(this.seconds.mul(w.speed)).mul(k)).mul(w.amplitude));
    }
    return height;
  }

  /** Raises and lowers the surface with the waves. */
  private buildSurface() {
    return positionLocal.add(vec3(0, this.waveHeightNode(this.worldXZ()), 0));
  }

  private buildColor() {
    const xz = this.worldXZ();
    const t = this.seconds;

    // Slow, large noise that breaks up straight lines along the shore.
    const drift = mx_noise_float(vec3(xz.mul(0.35), t.mul(0.12)));

    // --- How much water is between the camera and whatever is behind it ---
    const waterViewZ = positionView.z;
    const depthAt = (uv: Vec2Node): FloatNode => {
      const sceneViewZ = orthographicDepthToViewZ(
        viewportDepthTexture(uv).r,
        cameraNear,
        cameraFar,
      );
      return waterViewZ.sub(sceneViewZ).mul(this.viewToDepth);
    };

    // Bend the view a little with the waves, like looking through moving water.
    const bend = vec2(
      mx_noise_float(vec3(xz.mul(0.9), t.mul(0.5))),
      mx_noise_float(vec3(xz.mul(0.9).add(31.7), t.mul(0.5))),
    )
      .mul(this.pixelSize)
      .mul(1.6);
    const bentUV = screenUV.add(bend);
    // If the bent view lands on something in front of the water, do not bend.
    const useBent = step(0, depthAt(bentUV));
    const lookUV = this.refraction ? mix(screenUV, bentUV, useBent) : screenUV;
    const depth = depthAt(lookUV).max(0);
    const behind = this.refraction ? viewportSharedTexture(lookUV).rgb : undefined;

    // --- Colour bands by depth ---
    const band1 = step(this.limits.x, depth);
    const band2 = step(this.limits.y, depth);
    const band3 = step(this.limits.z, depth);
    let tint: THREE.Node<'vec3'> = mix(
      mix(mix(this.shallowColor, this.midColor, band1), this.deepColor, band2),
      this.abyssColor,
      band3,
    );
    // Black water, whatever lies under it: its edge is a scatter of pixels.
    let inBlack: FloatNode = float(0);
    for (let i = 0; i < MAX_BLACK_POOLS; i++) {
      const pool = this.blackPools.element(i) as unknown as THREE.Node<'vec3'>;
      const within = pool.z
        .sub(length(xz.sub(pool.xy)))
        .add(drift.mul(0.5))
        .div(BLACK_EDGE);
      inBlack = inBlack.max(step(bayerThreshold(), within));
    }
    inBlack = inBlack.mul(band2).mul(this.black);
    tint = mix(tint, this.blackColor, inBlack);
    // Shallow water is clear; deep water hides the bottom.
    const clarity = mix(
      mix(mix(float(0.5), float(0.28), band1), float(0.12), band2),
      float(0),
      band3,
    );
    // Without refraction, a flat sandy colour under the current light stands
    // in for the real sea floor, so the shallows keep their pale look.
    const sand = uniform(new THREE.Color(SEA_FLOOR)) as unknown as THREE.Node<'vec3'>;
    const seaFloor = behind ?? sand.mul(this.bottomLight);
    let color: THREE.Node<'vec3'> = mix(tint, seaFloor, clarity.mul(float(1).sub(inBlack)));

    // --- Fish under the surface ---
    // Each is a dark oval with a triangle for a tail, bending as it swims.
    let fishShadow: FloatNode = float(0);
    for (let i = 0; i < MAX_FISH_SHADOWS; i++) {
      const fish = this.fishShadows.element(i) as unknown as THREE.Node<'vec4'>;
      const offset = xz.sub(fish.xy);
      const lengthSquared = fish.z.mul(fish.z).add(fish.w.mul(fish.w));
      const scale = lengthSquared.max(0.0001);
      // Measured in fish lengths: `along` runs from -0.5 at the tail to 0.5 at the nose.
      const along = offset.x.mul(fish.z).add(offset.y.mul(fish.w)).div(scale);
      const tailward = float(0.5).sub(along).clamp(0, 1);
      const bend = sin(
        t
          .mul(8)
          .add(along.mul(5))
          .add(i * 1.7),
      )
        .mul(tailward)
        .mul(tailward)
        .mul(0.14);
      const across = offset.x.mul(fish.w).sub(offset.y.mul(fish.z)).div(scale).sub(bend);
      const bodyAlong = along.sub(0.1).div(0.4);
      const bodyAcross = across.div(0.17);
      const body = step(bodyAlong.mul(bodyAlong).add(bodyAcross.mul(bodyAcross)), 1);
      const tailAlong = float(-0.25).sub(along).div(0.25);
      const tail = step(0, tailAlong)
        .mul(step(tailAlong, 1))
        .mul(step(abs(across), tailAlong.mul(0.15)));
      fishShadow = fishShadow.max(body.max(tail).mul(step(0.0002, lengthSquared)));
    }
    fishShadow = fishShadow.mul(step(FISH_SHADOW_MIN_DEPTH, depth));
    color = color.mul(float(1).sub(fishShadow.mul(FISH_SHADOW_DARKNESS)));

    // --- Light patches that drift across open water ---
    const patch = step(
      0.28,
      mx_noise_float(vec3(xz.mul(vec2(0.22, 0.6)).add(t.mul(vec2(0.1, 0.22))), t.mul(0.08))),
    );
    color = mix(color, color.mul(1.09), patch.mul(band1));

    // --- Foam ---
    // A steady line where water meets land or posts.
    const edgeWidth = float(0.1)
      .add(drift.mul(0.05))
      .add(sin(t.mul(1.4)).mul(0.03))
      .mul(this.lively.mul(0.6).add(0.4));
    const edgeFoam = float(1).sub(step(edgeWidth, depth));

    // Thin lines that travel in toward the shore, fading as they arrive.
    const travel = fract(depth.mul(1.5).add(t.mul(0.32)).add(drift.mul(0.6)));
    const lapping = step(travel, 0.1)
      .mul(float(1).sub(step(1.25, depth)))
      .mul(step(0.22, depth))
      .mul(step(-0.15, mx_noise_float(vec3(xz.mul(0.8), t.mul(0.3)))))
      .mul(step(0.5, this.lively));

    // Small glints on open water.
    const glint = step(
      0.62,
      mx_noise_float(vec3(xz.mul(vec2(1.4, 2.6)).add(t.mul(vec2(0.5, 0.9))), t.mul(0.7))),
    )
      .mul(patch)
      .mul(step(0.5, this.lively));

    // Rings spreading from splashes.
    let ring: FloatNode = float(0);
    for (let i = 0; i < MAX_RIPPLES; i++) {
      // The array's element type is not inferred, so it is stated here.
      const ripple = this.ripples.element(i) as unknown as THREE.Node<'vec3'>;
      const age = t.sub(ripple.z);
      const radius = age.mul(RIPPLE_SPEED);
      const distance = length(xz.sub(ripple.xy));
      const alive = step(0, age).mul(float(1).sub(step(RIPPLE_SECONDS, age)));
      const width = float(0.09).mul(float(1).sub(age.div(RIPPLE_SECONDS)));
      const onRing = float(1).sub(smoothstep(width, width.add(0.01), abs(distance.sub(radius))));
      ring = ring.max(onRing.mul(alive));
    }

    // Small rings where rain lands, one at a time in each square of the sea.
    const square = xz.div(RAIN_RING_SPACING);
    const corner = floor(square);
    const chance = (salt: number): FloatNode =>
      fract(sin(corner.x.mul(12.9898).add(corner.y.mul(78.233)).add(salt)).mul(43758.5453));
    const life = fract(t.mul(1.3).add(chance(0)));
    const from = square
      .sub(corner)
      .sub(vec2(chance(3.1), chance(7.7)).mul(0.4).add(0.3))
      .mul(RAIN_RING_SPACING);
    const rainRing = step(abs(length(from).sub(life.mul(0.26))), 0.032)
      .mul(step(chance(11.3), this.rain))
      .mul(step(0.05, life));

    const foam = edgeFoam
      .max(lapping)
      .max(ring)
      .max(glint.mul(0.75))
      .max(rainRing.mul(0.45))
      .clamp(0, 1);

    // --- The world mirrored in the surface ---
    let reflected: THREE.Node<'vec3'> = vec3(0);
    let reflectedGlow: THREE.Node<'vec3'> = vec3(0);
    let share: FloatNode = float(0);
    if (this.mirrored) {
      // Where this spot is across and up the screen, in metres. Measured from
      // the world, not the camera, so the ripples stay put as the camera moves.
      const onScreen = cameraViewMatrix.mul(vec4(xz.x, 0, xz.y, 0));
      const across = onScreen.x;
      const upward = onScreen.y;
      // Ripples push each row of the reflection sideways by whole game pixels.
      const push = REFLECTION_WOBBLE_WIND - REFLECTION_WOBBLE;
      const wobble = floor(
        mx_noise_float(vec3(across.mul(0.3), upward.mul(2.2), t.mul(0.6)))
          .mul(this.ruffle.mul(push).add(REFLECTION_WOBBLE))
          .add(0.5),
      );
      // The mirrored picture is flipped left to right.
      const at = vec2(float(1).sub(screenUV.x).add(wobble.mul(this.pixelSize.x)), screenUV.y);
      const picture = texture(this.mirrored.color).sample(at);
      reflected = picture.rgb.mul(REFLECTION_LIGHT);
      reflectedGlow = texture(this.mirrored.glow).sample(at).rgb;
      // Wind breaks the reflection into streaks that lie across the screen.
      const streaks = step(
        this.ruffle.mul(REFLECTION_GAPS_WIND).add(REFLECTION_GAPS),
        mx_noise_float(vec3(across.mul(0.12), upward.mul(3.5), t.mul(0.45))),
      );
      share = picture.a.mul(streaks).mul(float(1).sub(foam)).mul(REFLECTION_SHARE);
    }

    return {
      color: mix(color, this.foamColor, foam),
      glint,
      reflected,
      reflectedGlow,
      share,
      aurora: this.buildAurora(xz).mul(float(1).sub(foam)),
    };
  }

  /**
   * The northern lights as the sea mirrors them. The camera never sees the
   * sky, so this is where they are seen. The pattern belongs to the world, as
   * the ripples do, and stays put as the player walks.
   */
  private buildAurora(xz: Vec2Node): THREE.Node<'vec3'> {
    const t = this.seconds;
    const place = cameraViewMatrix.mul(vec4(xz.x, 0, xz.y, 0));
    // Ripples push each row sideways, as they do the rest of a reflection.
    const row = floor(place.y.mul(8)).div(8);
    const shake = mx_noise_float(vec3(place.x.mul(0.4), row.mul(2.6), t.mul(0.7)));
    const across = place.x.add(shake.mul(this.ruffle.mul(0.5).add(0.22)));
    const wind = mx_noise_float(vec3(across.mul(0.11), t.mul(0.045), 3.1))
      .mul(3.4)
      .add(mx_noise_float(vec3(across.mul(0.42), t.mul(0.08), 8.7)));
    const up = place.y.add(wind).div(AURORA_SPACING);
    const curtain = floor(up);
    // 0 along the upper edge of a curtain, 1 where the next begins.
    const down = float(1).sub(up.sub(curtain));
    const rays = mx_noise_float(vec3(across.mul(1.35), t.mul(0.16), curtain.mul(5.3)));
    // Not every curtain is lit along its whole length.
    const lit = mx_noise_float(vec3(across.mul(0.09), t.mul(0.05), curtain.mul(9.1).add(40)));
    const strength = float(1)
      .sub(down.mul(1.45))
      .clamp(0, 1)
      .mul(rays.mul(1.3).add(0.62).clamp(0.08, 1))
      .mul(lit.mul(2.2).add(0.6).clamp(0, 1));
    // Gaps lie across it where the surface tilts away.
    const gaps = step(
      this.ruffle.mul(0.9).sub(0.62),
      mx_noise_float(vec3(place.x.mul(0.16), row.mul(3.2), t.mul(0.4))),
    );
    const level = floor(strength.mul(3.3).add(bayerThreshold())).div(3).clamp(0, 1);
    const color = (hex: number): THREE.Node<'vec3'> => {
      const { r, g, b } = new THREE.Color(hex);
      return vec3(r, g, b);
    };
    const hue = mix(
      mix(color(AURORA_COLORS.low), color(AURORA_COLORS.middle), step(0.2, down)),
      color(AURORA_COLORS.high),
      step(0.42, down),
    );
    return hue.mul(level).mul(gaps).mul(this.aurora);
  }
}
