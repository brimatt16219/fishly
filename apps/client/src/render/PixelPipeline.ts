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
  texture,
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
 *
 * On high quality two more things are added. Light shafts are laid over the
 * small picture in step 2. Glow is a blurred copy of everything marked as
 * giving off light (see `glow.ts`), added on top in step 3.
 */

/** Off, a smooth halo over the crisp pixels, or a halo made of game pixels. */
export type GlowMode = 'off' | 'soft' | 'pixel';

/** How much each pixel of the blur counts, from the middle outward. */
const BLUR_WEIGHTS = [0.227, 0.194, 0.121, 0.054, 0.016] as const;
/** Haze that shafts light up lies below this height, in metres. */
const HAZE_TOP = 7;
/** How many times each pixel looks up the shadow map to find shade in the air above it. */
const SHAFT_STEPS = 8;
/** The height at which the pattern of shafts is laid out. */
const SHAFT_PLANE = 3;
/** Cloud drift over the ground in metres a second, matching the cloud shadows. */
const CLOUD_DRIFT = new THREE.Vector2(0.22, 0.12);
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

  /** How strong the halo round glowing things is. */
  readonly glowStrength = uniform(0.85);
  /** How bright light shafts are. The sky sets this for the hour and the clouds. */
  readonly shaftStrength = uniform(0);
  readonly shaftColor = uniform(new THREE.Color(1, 1, 1));
  /** Points from the ground up at the sun or moon. The sky keeps it current. */
  readonly lightDirection = new THREE.Vector3(0.4, 0.8, 0.4);

  private readonly scenePass: FixedSizePass;
  /** The finished small picture, without and with light shafts. Only the one in use is drawn. */
  private readonly edges: ReturnType<typeof rtt>;
  private edgesWithShafts: ReturnType<typeof rtt> | undefined;
  /** The light whose shadows cut the shafts. */
  private shaftLight: THREE.DirectionalLight | undefined;
  private readonly glowAcross: ReturnType<typeof rtt>;
  private readonly glowBlurred: ReturnType<typeof rtt>;
  private readonly pipeline: THREE.RenderPipeline;
  private glowMode: GlowMode = 'soft';
  private shaftsOn = true;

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
  /** Which way shafts run across the ground as seen from the camera. */
  private readonly shaftAlong = uniform(new THREE.Vector2(1, 0));
  /** Slides the pattern of shafts so it stays put in the world as the camera moves. */
  private readonly shaftSlide = uniform(new THREE.Vector2(0, 0));
  /** Shafts fade out when the camera looks straight along the light. */
  private readonly shaftFade = uniform(1);
  /** The direction from the scene back to the camera, and where the camera is over the ground. */
  private readonly toCamera = uniform(new THREE.Vector3(0, 1, 0));
  private readonly cameraPlace = uniform(new THREE.Vector2());
  private readonly lastCamera = new THREE.Vector2(Number.NaN, 0);
  private lastSeconds = 0;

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
    this.scenePass.setMRT(mrt({ output, normal: normalView, glow: vec4(0, 0, 0, 1) }));

    this.edges = rtt(this.buildEdgeNode(), 1, 1, nearest);

    // The glow picture is blurred across, then down. It is smoothed when
    // read, so the halo can be soft over the scaled-up picture.
    const smooth = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    const glowTexture = this.scenePass.getTextureNode('glow');
    this.glowAcross = rtt(
      this.buildBlurNode((at) => glowTexture.sample(at), 1, 0),
      1,
      1,
      smooth,
    );
    this.glowBlurred = rtt(
      this.buildBlurNode((at) => this.glowAcross.sample(at), 0, 1),
      1,
      1,
      smooth,
    );

    this.pipeline = new THREE.RenderPipeline(this.renderer, this.buildUpscaleNode());
  }

  get glow(): GlowMode {
    return this.glowMode;
  }

  /**
   * Names the light whose shadows cut the light shafts. Without one there
   * are no shafts. They start a frame late, once the shadow map exists.
   */
  useShadowsFrom(light: THREE.DirectionalLight): void {
    this.shaftLight = light;
  }

  get shafts(): boolean {
    return this.shaftsOn;
  }

  /** Switching either rebuilds the final step, so what is off costs nothing. */
  setEffects(glow: GlowMode, shafts: boolean): void {
    if (glow === this.glowMode && shafts === this.shaftsOn) return;
    this.glowMode = glow;
    this.shaftsOn = shafts;
    this.pipeline.outputNode = this.buildUpscaleNode();
    this.pipeline.needsUpdate = true;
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
    for (const picture of [this.edges, this.edgesWithShafts, this.glowAcross, this.glowBlurred]) {
      picture?.setSize(this.size.width, this.size.height);
    }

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
    this.updateShafts();
    this.prepareShafts();
    this.pipeline.render();
  }

  /**
   * Shafts are bands of light that run across the picture the way the sun's
   * rays do when seen from the camera. This works out that direction, and
   * slides the pattern so it stays fixed to the world while the camera moves
   * and drifts with the clouds.
   */
  /** Builds the picture with shafts the first time the light's shadow map is there to read. */
  private prepareShafts(): void {
    if (this.edgesWithShafts) return;
    const shadow = this.shaftLight?.shadow;
    const depth = shadow?.map?.depthTexture;
    if (!shadow || !depth) return;
    const nearest = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    this.edgesWithShafts = rtt(this.buildEdgeNode({ depth, shadow }), 1, 1, nearest);
    this.edgesWithShafts.setSize(this.size.width, this.size.height);
    this.pipeline.outputNode = this.buildUpscaleNode();
    this.pipeline.needsUpdate = true;
  }

  private updateShafts(): void {
    const e = this.camera.matrixWorld.elements;
    // The direction from the scene back to the camera.
    const viewX = e[8] ?? 0;
    const viewY = e[9] ?? 1;
    const viewZ = e[10] ?? 0;
    const light = this.lightDirection;
    // Where a ray of light appears to run on level ground, seen from the camera.
    const rise = light.y / Math.max(viewY, 0.01);
    let alongX = light.x - viewX * rise;
    let alongZ = light.z - viewZ * rise;
    const size = Math.hypot(alongX, alongZ);
    this.shaftFade.value = Math.min(1, Math.max(0, (size - 0.15) / 0.35));
    if (size > 0.001) {
      alongX /= size;
      alongZ /= size;
      this.shaftAlong.value.set(alongX, alongZ);
    } else {
      alongX = this.shaftAlong.value.x;
      alongZ = this.shaftAlong.value.y;
    }

    const cameraX = e[12] ?? 0;
    const cameraZ = e[14] ?? 0;
    this.toCamera.value.set(viewX, viewY, viewZ);
    this.cameraPlace.value.set(cameraX, cameraZ);
    if (Number.isNaN(this.lastCamera.x)) this.lastCamera.set(cameraX, cameraZ);
    const seconds = this.seconds.value;
    const elapsed = Math.min(0.1, Math.max(0, seconds - this.lastSeconds));
    this.lastSeconds = seconds;
    const movedX = cameraX - this.lastCamera.x - CLOUD_DRIFT.x * elapsed;
    const movedZ = cameraZ - this.lastCamera.y - CLOUD_DRIFT.y * elapsed;
    this.lastCamera.set(cameraX, cameraZ);
    // First part: across the shafts. Second part: along them.
    this.shaftSlide.value.x += movedX * -alongZ + movedZ * alongX;
    this.shaftSlide.value.y += movedX * alongX + movedZ * alongZ;
  }

  /** One pass of a blur along one direction, in whole game pixels. */
  private buildBlurNode(
    read: (at: THREE.Node<'vec2'>) => THREE.Node<'vec4'>,
    x: number,
    y: number,
  ) {
    return Fn(() => {
      const texel = vec2(x, y).div(this.internalSize);
      let total: THREE.Node<'vec3'> = read(uv()).rgb.mul(BLUR_WEIGHTS[0]);
      for (let i = 1; i < BLUR_WEIGHTS.length; i++) {
        const weight = BLUR_WEIGHTS[i] ?? 0;
        const step = texel.mul(i);
        total = total
          .add(read(uv().add(step)).rgb.mul(weight))
          .add(read(uv().sub(step)).rgb.mul(weight));
      }
      return vec4(total, 1);
    })();
  }

  private buildEdgeNode(shafts?: { depth: THREE.DepthTexture; shadow: THREE.LightShadow }) {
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

      // --- Light shafts ---
      let shaft: THREE.Node<'vec3'> = vec3(0, 0, 0);
      if (shafts) {
        // Follow the line of sight up from this pixel to the height the
        // pattern is laid out at, so shafts hang in the air and are not
        // painted onto roofs and treetops.
        const inAir = world.add(
          this.toCamera.mul(float(SHAFT_PLANE).sub(world.y).div(this.toCamera.y)),
        );
        const fromCamera = inAir.xz.sub(this.cameraPlace);
        const across = fromCamera
          .dot(vec2(this.shaftAlong.y.negate(), this.shaftAlong.x))
          .add(this.shaftSlide.x);
        const along = fromCamera.dot(this.shaftAlong).add(this.shaftSlide.y);
        // Long bands a few metres wide, slowly changing shape.
        const band = mx_noise_float(
          vec3(across.mul(0.16), along.mul(0.012), this.seconds.mul(0.02)),
        );
        const level = step(0.16, band).mul(0.55).add(step(0.36, band).mul(0.45));
        // Less haze above tall things, so they stand out of the light.
        const air = clamp(float(HAZE_TOP).sub(world.y).div(HAZE_TOP), 0, 1);

        // Walk up the line of sight from the surface to the top of the haze,
        // asking the shadow map at each stop whether the air there is in
        // shade. A tree or a roof cuts a dark streak into the light.
        const toLight = uniform(shafts.shadow.matrix);
        const bias = shafts.shadow.bias;
        const reach = float(HAZE_TOP).sub(world.y).max(0).div(this.toCamera.y);
        let sunlit: THREE.Node<'float'> = float(0);
        for (let i = 0; i < SHAFT_STEPS; i++) {
          const stop = world.add(this.toCamera.mul(reach.mul((i + 0.5) / SHAFT_STEPS)));
          const projected = toLight.mul(vec4(stop, 1));
          const place = projected.xyz.div(projected.w);
          const open = (
            texture(shafts.depth, vec2(place.x, place.y.oneMinus())) as unknown as {
              compare(depth: THREE.Node<'float'>): THREE.Node<'float'>;
            }
          ).compare(place.z.add(bias));
          sunlit = sunlit.add(open);
        }
        // Rounded to quarters, so the streaks have hard edges like everything else.
        const amount = air.mul(sunlit.div(SHAFT_STEPS)).mul(4).add(0.5).floor().div(4);

        shaft = this.shaftColor.mul(level).mul(amount).mul(this.shaftStrength).mul(this.shaftFade);
      }

      // --- Colour wash for the time of day ---
      const lit = misted.mul(brightness).add(shaft);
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
      const withShafts = this.shaftsOn ? this.edgesWithShafts : undefined;
      const picture = (withShafts ?? this.edges).sample(centre);
      if (this.glowMode === 'off') return picture;
      // A soft halo reads the blur between game pixels; a pixel halo reads it
      // at the middle of each one.
      const smoothAt = screenPixel.div(this.scale).add(PAD).add(shift).div(this.internalSize);
      const halo = this.glowBlurred.sample(this.glowMode === 'soft' ? smoothAt : centre).rgb;
      return vec4(picture.rgb.add(halo.mul(this.glowStrength)), picture.a);
    })();
  }
}
