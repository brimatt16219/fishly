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
import { ToonMaterial } from '../render/toon';
import { WAVES } from './waves';

const SIZE = 96;
const CELL = 0.5;
const MAX_RIPPLES = 8;
const RIPPLE_SECONDS = 2.6;
const RIPPLE_SPEED = 1.1;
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

  private readonly seconds = uniform(0);
  private readonly centre = uniform(new THREE.Vector2());
  /** How much of a metre along the view is a metre straight down. */
  private readonly viewToDepth = uniform(0.53);
  private readonly pixelSize = uniform(new THREE.Vector2(1, 1));
  private readonly ripples = uniformArray(
    Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector3(0, 0, -1000)),
  );
  private nextRipple = 0;

  constructor() {
    const geometry = new THREE.PlaneGeometry(SIZE, SIZE, SIZE / CELL, SIZE / CELL);
    geometry.rotateX(-Math.PI / 2);

    const material = new ToonMaterial();
    // Marked see-through so it is drawn after solid things and can read them.
    // It still fills its pixels completely.
    material.transparent = true;
    material.positionNode = this.buildSurface();
    const color = this.buildColor();
    material.colorNode = color.mul(SUN_SHARE);
    material.emissiveNode = color.mul(this.skyGlow).mul(SKY_SHARE);

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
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
    const lookUV = mix(screenUV, bentUV, useBent);
    const depth = depthAt(lookUV).max(0);
    const behind = viewportSharedTexture(lookUV).rgb;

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
    let color: THREE.Node<'vec3'> = mix(tint, behind, clarity);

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
    return mix(color, this.foamColor, foam.clamp(0, 1));
  }
}
