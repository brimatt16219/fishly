import {
  abs,
  cameraFar,
  cameraNear,
  float,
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
  uniform,
  uniformArray,
  vec2,
  vec3,
  viewportDepthTexture,
  viewportSharedTexture,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { FishShadow } from '../fish/shoal';
import { glows } from '../render/glow';
import { ToonMaterial } from '../render/toon';
import { WAVES } from './waves';

const SIZE = 96;
const CELL = 0.5;
const MAX_RIPPLES = 8;
const RIPPLE_SECONDS = 2.6;
const RIPPLE_SPEED = 1.1;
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
  readonly shallowColor = uniform(new THREE.Color(0x7fd6c8));
  readonly midColor = uniform(new THREE.Color(0x3fa7b0));
  readonly deepColor = uniform(new THREE.Color(0x2a7890));
  readonly abyssColor = uniform(new THREE.Color(0x1f5f7c));
  readonly foamColor = uniform(new THREE.Color(0xf4fbf6));
  /**
   * The colour of the sky overhead. The sea mirrors the sky more than it
   * catches the sun, which keeps it blue under an orange sunset.
   */
  readonly skyGlow = uniform(new THREE.Color(0xe6f4ff));
  /** The light falling on the sea floor. The sky keeps it current. */
  readonly bottomLight = uniform(new THREE.Color(1, 1, 1));

  private readonly material = new ToonMaterial();
  private refraction = true;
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
    const geometry = new THREE.PlaneGeometry(SIZE, SIZE, SIZE / CELL, SIZE / CELL);
    geometry.rotateX(-Math.PI / 2);

    const material = this.material;
    // Marked see-through so it is drawn after solid things and can read them.
    // It still fills its pixels completely.
    material.transparent = true;
    material.positionNode = this.buildSurface();
    this.applyColor();

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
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

  private applyColor(): void {
    const { color, glint } = this.buildColor();
    this.material.colorNode = color.mul(SUN_SHARE);
    this.material.emissiveNode = color.mul(this.skyGlow).mul(SKY_SHARE);
    // Glints sparkle by day and fade with the sky at night.
    glows(this.material, this.skyGlow.mul(glint).mul(GLINT_GLOW));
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
    const band1 = step(0.55, depth);
    const band2 = step(1.5, depth);
    const band3 = step(3.2, depth);
    const tint = mix(
      mix(mix(this.shallowColor, this.midColor, band1), this.deepColor, band2),
      this.abyssColor,
      band3,
    );
    // Shallow water is clear; deep water hides the bottom.
    const clarity = mix(
      mix(mix(float(0.5), float(0.28), band1), float(0.12), band2),
      float(0),
      band3,
    );
    // Without refraction, a flat sandy colour under the current light stands
    // in for the real sea floor, so the shallows keep their pale look.
    const sand = uniform(new THREE.Color(SEA_FLOOR)) as unknown as THREE.Node<'vec3'>;
    const floor = behind ?? sand.mul(this.bottomLight);
    let color: THREE.Node<'vec3'> = mix(tint, floor, clarity);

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
      .add(sin(t.mul(1.4)).mul(0.03));
    const edgeFoam = float(1).sub(step(edgeWidth, depth));

    // Thin lines that travel in toward the shore, fading as they arrive.
    const travel = fract(depth.mul(1.5).add(t.mul(0.32)).add(drift.mul(0.6)));
    const lapping = step(travel, 0.1)
      .mul(float(1).sub(step(1.25, depth)))
      .mul(step(0.22, depth))
      .mul(step(-0.15, mx_noise_float(vec3(xz.mul(0.8), t.mul(0.3)))));

    // Small glints on open water.
    const glint = step(
      0.62,
      mx_noise_float(vec3(xz.mul(vec2(1.4, 2.6)).add(t.mul(vec2(0.5, 0.9))), t.mul(0.7))),
    ).mul(patch);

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

    const foam = edgeFoam.max(lapping).max(ring).max(glint.mul(0.75));
    return { color: mix(color, this.foamColor, foam.clamp(0, 1)), glint };
  }
}
