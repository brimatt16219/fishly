import {
  clamp,
  dot,
  Fn,
  float,
  floor,
  mix,
  mrt,
  mx_noise_float,
  normalView,
  output,
  rtt,
  smoothstep,
  step,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { chooseInternalSize, type InternalSize, PAD } from './resolution';

/**
 * Draws the scene small, then scales it up with crisp pixels.
 *
 * 1. The scene is drawn into a low-resolution picture: colour, depth, and the
 *    direction each surface faces.
 * 2. A finishing pass, still at low resolution, lays mist over low ground,
 *    darkens outlines, brightens raised edges, and applies the colour wash
 *    for the time of day.
 * 3. The result is scaled up by a whole number, shifted by the part of a pixel
 *    that the camera snap removed.
 */
class FixedSizePass extends THREE.PassNode {
  internalWidth = 1;
  internalHeight = 1;

  // The base class sizes itself to the screen every frame. This pass keeps the
  // low-resolution size instead.
  override setSize(): void {
    super.setSize(this.internalWidth, this.internalHeight);
  }
}

export interface PixelPipelineOptions {
  /** Use WebGL 2 even where WebGPU is available, for comparing the two. */
  forceWebGL?: boolean;
}

export class PixelPipeline {
  readonly renderer: THREE.WebGPURenderer;
  /** How much darker an outline is than the surface it is drawn on, 0 to 1. */
  readonly outlineStrength = uniform(0.42);
  /** How much brighter a raised edge is, 0 to 1. */
  readonly highlightStrength = uniform(0.22);

  /** Colour wash over the finished picture. White leaves it unchanged. */
  readonly tint = uniform(new THREE.Color(1, 1, 1));
  /** 1 leaves colours alone, lower is greyer, higher is richer. */
  readonly saturation = uniform(1);
  /** How thick the mist over water and low ground is, 0 to 1. */
  readonly mistAmount = uniform(0);
  readonly mistColor = uniform(new THREE.Color(1, 1, 1));
  /** Mist is thickest at this height and below, in metres above the sea. */
  readonly mistFloor = uniform(0.1);
  /** Mist is gone above this height. */
  readonly mistCeiling = uniform(1.5);
  /** Running game time, for drifting the mist. */
  readonly seconds = uniform(0);

  private readonly scenePass: FixedSizePass;
  private readonly edges: ReturnType<typeof rtt>;
  private readonly pipeline: THREE.RenderPipeline;

  private readonly internalSize = uniform(new THREE.Vector2(1, 1));
  private readonly screenSize = uniform(new THREE.Vector2(1, 1));
  private readonly scale = uniform(1);
  private readonly offset = uniform(new THREE.Vector2(0, 0));
  private readonly depthRange = uniform(1);
  private readonly cameraNear = uniform(1);
  /** Width and height of what the camera sees, in metres. */
  private readonly viewMetres = uniform(new THREE.Vector2(1, 1));
  /** Where the camera is and which way it faces. */
  private readonly cameraWorld = uniform(new THREE.Matrix4());

  private size: InternalSize = { scale: 1, width: 1, height: 1 };
  private readonly bufferSize = new THREE.Vector2();

  constructor(
    scene: THREE.Scene,
    private readonly camera: THREE.OrthographicCamera,
    options: PixelPipelineOptions = {},
  ) {
    this.renderer = new THREE.WebGPURenderer({
      antialias: false,
      forceWebGL: options.forceWebGL ?? false,
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.BasicShadowMap;

    const nearest = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };

    this.scenePass = new FixedSizePass(THREE.PassNode.COLOR, scene, camera, nearest);
    this.scenePass.setMRT(mrt({ output, normal: normalView }));

    this.edges = rtt(this.buildEdgeNode(), 1, 1, nearest);
    this.pipeline = new THREE.RenderPipeline(this.renderer, this.buildUpscaleNode());
  }

  /** Must finish before the first frame. */
  async init(): Promise<void> {
    await this.renderer.init();
  }

  get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  get internal(): InternalSize {
    return this.size;
  }

  get backendName(): string {
    const backend = this.renderer.backend as { isWebGPUBackend?: boolean };
    return backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2';
  }

  /** Call when the window changes size. Returns the new low-resolution size. */
  resize(cssWidth: number, cssHeight: number, devicePixelRatio: number): InternalSize {
    this.renderer.setPixelRatio(devicePixelRatio);
    this.renderer.setSize(cssWidth, cssHeight, false);
    this.renderer.getDrawingBufferSize(this.bufferSize);

    this.size = chooseInternalSize(this.bufferSize.x, this.bufferSize.y);
    this.scenePass.internalWidth = this.size.width;
    this.scenePass.internalHeight = this.size.height;
    this.edges.setSize(this.size.width, this.size.height);

    this.internalSize.value.set(this.size.width, this.size.height);
    this.screenSize.value.copy(this.bufferSize);
    this.scale.value = this.size.scale;
    return this.size;
  }

  /** `offset` is what the camera snap removed, in game pixels. */
  render(offset: THREE.Vector2): void {
    this.offset.value.copy(offset);
    this.depthRange.value = this.camera.far - this.camera.near;
    this.cameraNear.value = this.camera.near;
    this.cameraWorld.value.copy(this.camera.matrixWorld);
    this.viewMetres.value.set(
      this.camera.right - this.camera.left,
      this.camera.top - this.camera.bottom,
    );
    this.pipeline.render();
  }

  private buildEdgeNode() {
    const colorTexture = this.scenePass.getTextureNode('output');
    const depthTexture = this.scenePass.getTextureNode('depth');
    const normalTexture = this.scenePass.getTextureNode('normal');
    const texel = vec2(1, 1).div(this.internalSize);

    // Where two surfaces meet, only one of them should get the highlight.
    // This picks the one facing more toward the upper right of the screen.
    const highlightSide = vec3(1, 1, 1);

    return Fn(() => {
      const here = uv();
      const color = colorTexture.sample(here);
      const depth = depthTexture.sample(here).r;
      const normal = normalTexture.sample(here).rgb;

      let dropBehind: THREE.Node<'float'> = float(0);
      let raisedEdge: THREE.Node<'float'> = float(0);

      for (const [x, y] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const there = here.add(vec2(x, y).mul(texel));
        // The camera has no perspective, so depth is a plain distance.
        // Positive means the neighbour is further away, in metres.
        const further = depthTexture.sample(there).r.sub(depth).mul(this.depthRange);
        const neighbourNormal = normalTexture.sample(there).rgb;

        dropBehind = dropBehind.add(clamp(further, 0, 1000));

        const turnsAway = float(1).sub(dot(normal, neighbourNormal));
        const onHighlightSide = smoothstep(
          -0.01,
          0.01,
          dot(normal.sub(neighbourNormal), highlightSide),
        );
        const notBehind = step(-0.05, further);
        raisedEdge = raisedEdge.add(turnsAway.mul(onHighlightSide).mul(notBehind));
      }

      // A pixel whose neighbours fall away behind it is on an object's outline.
      const isOutline = smoothstep(0.3, 0.45, dropBehind);
      const isRaisedEdge = step(0.1, raisedEdge);

      const brightness = mix(
        float(1).add(isRaisedEdge.mul(this.highlightStrength)),
        float(1).sub(this.outlineStrength),
        isOutline,
      );
      // --- Mist ---
      // Work out where in the world this pixel is, from its place on screen
      // and its distance from the camera.
      const viewPosition = vec3(
        here.x.sub(0.5).mul(this.viewMetres.x),
        float(0.5).sub(here.y).mul(this.viewMetres.y),
        depth.mul(this.depthRange).add(this.cameraNear).negate(),
      );
      const world = this.cameraWorld.mul(vec4(viewPosition, 1)).xyz;
      // Mist lies in two flat layers, thicker near the water.
      const lowness = clamp(
        this.mistCeiling.sub(world.y).div(this.mistCeiling.sub(this.mistFloor)),
        0,
        1,
      );
      const layers = step(0.3, lowness).mul(0.5).add(step(0.85, lowness).mul(0.5));
      // It drifts in long wisps with clear water between them.
      const patch = mx_noise_float(
        vec3(
          world.xz.add(this.seconds.mul(vec2(0.3, 0.12))).mul(vec2(0.14, 0.5)),
          this.seconds.mul(0.03),
        ),
      );
      const patches = step(0.3, patch).mul(0.5).add(step(0.5, patch).mul(0.5));
      const mist = layers.mul(patches).mul(this.mistAmount);
      const misted = mix(color.rgb, this.mistColor, mist);

      // --- Colour wash for the time of day ---
      const lit = misted.mul(brightness);
      const grey = dot(lit, vec3(0.2126, 0.7152, 0.0722));
      const graded = mix(vec3(grey, grey, grey), lit, this.saturation).mul(this.tint);
      return vec4(graded, color.a);
    })();
  }

  private buildUpscaleNode() {
    return Fn(() => {
      // Screen coordinates here run downward, while the camera's up axis runs
      // upward, so the vertical part of the shift is reversed.
      const shift = this.offset.mul(vec2(1, -1));
      const screenPixel = uv().mul(this.screenSize);
      const gamePixel = floor(screenPixel.div(this.scale).add(PAD).add(shift));
      const centre = gamePixel.add(0.5).div(this.internalSize);
      return this.edges.sample(centre);
    })();
  }
}
