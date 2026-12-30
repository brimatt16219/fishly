import {
  clamp,
  dot,
  Fn,
  float,
  floor,
  length,
  mix,
  mrt,
  mx_noise_float,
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
import { BEHIND } from '../behind/mode';
import { LIGHT_LINE } from '../daylight/line';
import { bayerAt, bayerThreshold } from '../effects/dither';
import { unsheltered } from '../swelter/shelter';
import { blended, unlit } from './glow';
import { directions, OUTLINE } from './outline';
import { Reflection } from './Reflection';
import {
  chooseInternalSize,
  chooseScale,
  chooseWideScale,
  type InternalSize,
  PAD,
} from './resolution';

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
 * small picture in step 2: rays that slant in from the side of the screen the
 * light comes from, widen a little, and fade out before they land. Glow is a blurred copy of everything marked as
 * giving off light (see `glow.ts`), added on top in step 3.
 */

/** Off, a smooth halo over the crisp pixels, or a halo made of game pixels. */
export type GlowMode = 'off' | 'soft' | 'pixel';
/** How far glow spreads. Short reads about half as many pixels, for medium quality. */
export type GlowReach = 'full' | 'short';

/** How much each pixel of the blur counts, from the middle outward. */
const BLUR_FULL = [0.227, 0.194, 0.121, 0.054, 0.016] as const;
const BLUR_SHORT = [0.4, 0.24, 0.06] as const;
/**
 * Rays always slant. Straight down the screen they look like pillars, and
 * flat across it like stripes, so the lean is kept between these two angles
 * from straight down, in radians, whatever the true angle of the light.
 */
const LEAN_LEAST = (24 * Math.PI) / 180;
const LEAN_MOST = (58 * Math.PI) / 180;
/** When the light is this close to straight down the screen, rays fade so they can change sides unseen. */
const LEAN_FADE = (4 * Math.PI) / 180;
/** How much rays widen for each metre they travel across the picture. */
const SHAFT_FAN = 0.02;
/**
 * Rays are brightest at the edge of the picture they enter by. Each one ends
 * somewhere between these two distances past the middle, in metres, having
 * faded over the length below.
 */
const SHAFT_END_NEAR = -1;
const SHAFT_END_FAR = 8;
const SHAFT_FADE = 9;
/** How fast rays come and go, and how much of the time each one is lit. */
const SHAFT_RATE = 0.07;
const SHAFT_REST = 0.3;
/**
 * A ray mostly brightens what is behind it, which keeps colours rich and
 * reads as light. Only a little is laid over the top as pale haze, which on
 * its own reads as fog.
 */
const BEAM_LIGHT = 1.4;
const BEAM_HAZE = 0.25;
/**
 * In a rainbow each ray is split as a prism splits light: wider by this much,
 * in flat bands of these colours, lit for more of the time, and laid on more
 * thickly so that the colours show on sand and grass alike.
 */
const RAINBOW = [0xff5a4a, 0xff9a3a, 0xffe04a, 0x5ae070, 0x4aa8ff, 0x9a70ff] as const;
const RAINBOW_WIDER = 0.8;
const RAINBOW_REST = -0.35;
const RAINBOW_HAZE = 0.6;
const RAINBOW_LIGHT = 0.65;
/** Specks of dust that catch the light inside a ray: how many pixels in a thousand, and how bright. */
const MOTES_PER_THOUSAND = 3.5;
const MOTE_LIGHT = 1.3;
/**
 * Fog is clear for this many metres round the player, so that a cast and its
 * bobber can always be seen, and at its thickest this far off. It comes on in
 * this many flat steps, with the dot pattern between them.
 */
const FOG_CLEAR = 6.5;
const FOG_FULL = 19;
const FOG_STEPS = 7;
/** Lying mist keeps this many metres off the player, comes in over the next few, in so many steps. */
const MIST_CLEAR = 2.2;
const MIST_FADE = 3.5;
const MIST_STEPS = 3;
/** The most of what is behind that fog hides. */
const FOG_MOST = 0.86;
/** While the picture opens out or draws in, what lies past its edge has this much of its light. */
const VEIL_LIGHT = 0.3;
/** How wide the band of dots is at that edge, as a share of half the screen. */
const VEIL_BAND = 0.22;
/** Rain patters: how many pixels in a thousand flash at once, and how often they change. */
const PATTER_PER_THOUSAND = 7;
const PATTER_RATE = 11;
/** Game pixels in a metre. */
const PIXELS_PER_METRE = 16;
/** How much brighter the edge of a ghost is than the rest of it, where other things have a dark line. */
const LIGHT_RIM = 1.6;
/** The rim of somebody seen through a wall. */
const SHAPE_RIM = '#fff1c4';
/** How much brighter they are behind a house that is seen through, which lies over them a little. */
const SHAPE_LIFT = 1.3;

/** What two meshes have in common that are drawn by the same shader: their surface, what their shape tells of each corner, and how they are lit. */
function kindOf(mesh: THREE.Mesh, isMirrored: boolean): string {
  const { material, geometry, receiveShadow } = mesh;
  const surfaces = (Array.isArray(material) ? material : [material]).map(({ uuid }) => uuid);
  const tells = Object.keys(geometry.attributes).sort();
  const copies = mesh instanceof THREE.InstancedMesh;
  return [...surfaces, ...tells, copies, receiveShadow, isMirrored].join();
}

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
  /**
   * How far the mist lies in large soft ribbons, wider than a person is tall,
   * instead of thin wisps, 0 to 1. They leave a clear space round the player
   * and over one circle of water, as (x, z, radius).
   */
  readonly mistLying = uniform(0);
  readonly mistClear = uniform(new THREE.Vector3(0, 0, 0));
  /** How thick the fog is away from the player, 0 to 1, and what it is thick round. */
  readonly fogAmount = uniform(0);
  readonly fogColor = uniform(new THREE.Color(1, 1, 1));
  readonly fogCentre = uniform(new THREE.Vector2());
  /** How many times as far as usual one sees in fog: more while the picture shows more. */
  readonly fogReach = uniform(1);
  /**
   * Where the edge of the picture is while it opens out or draws in, as a share
   * of half the screen from the middle. Past it is dim. 2 is past every corner.
   */
  readonly veil = uniform(2);
  /** How hard it rains on whatever faces the sky, 0 to 1. */
  readonly rain = uniform(0);
  /** Running game time, for drifting the mist. */
  readonly seconds = uniform(0);

  /** How strong the halo round glowing things is. */
  readonly glowStrength = uniform(0.85);
  /** How bright light shafts are. The sky sets this for the hour and the clouds. */
  readonly shaftStrength = uniform(0);
  readonly shaftColor = uniform(new THREE.Color(1, 1, 1));
  /** How far the shafts are split into the colours of a rainbow, 0 to 1. */
  readonly rainbow = uniform(0);
  /** Points from the ground up at the sun or moon. The sky keeps it current. */
  readonly lightDirection = new THREE.Vector3(0.4, 0.8, 0.4);

  /** The world as the sea mirrors it. Drawn only while `reflections` is on. */
  readonly reflection: Reflection;
  /** Whether the mirrored picture is drawn each frame. High quality only. */
  reflections = false;
  /** Things left out of the mirrored picture, such as the sea itself. */
  readonly unreflected: THREE.Object3D[] = [];

  private readonly scenePass: FixedSizePass;
  /** The finished small picture, without and with light shafts. Only the one in use is drawn. */
  private readonly edges: ReturnType<typeof rtt>;
  private readonly edgesWithShafts: ReturnType<typeof rtt>;
  /** The blurred glow, at full and at short reach. Only the one in use is drawn. */
  private readonly glowBlurred: Record<GlowReach, ReturnType<typeof rtt>>;
  private readonly glowPasses: ReturnType<typeof rtt>[] = [];
  private readonly pipeline: THREE.RenderPipeline;
  private glowMode: GlowMode = 'soft';
  private reach: GlowReach = 'full';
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
  /** Straight up in the world, as the camera sees it. */
  private readonly skyward = uniform(new THREE.Vector3(0, 1, 0));
  /** Which way rays travel across the picture: x to the right, y up. */
  private readonly shaftAlong = uniform(new THREE.Vector2(0.5, -0.87));
  /** Slides the rays sideways so they stay put in the world as the camera moves. */
  private readonly shaftSlide = uniform(0);
  /** Rays fade out while the light passes straight down the screen. */
  private readonly shaftFade = uniform(1);
  /** Where the camera is, measured along its own right and up directions, in metres. */
  private readonly cameraPlace = uniform(new THREE.Vector2());
  private readonly lastCameraPlace = new THREE.Vector2(Number.NaN, 0);
  private shaftSide = 1;

  private size: InternalSize = { scale: 1, width: 1, height: 1 };
  /** Another scale than the usual one, or nothing for that. */
  private askedScale: number | undefined;
  private readonly bufferSize = new THREE.Vector2();

  constructor(
    private readonly scene: THREE.Scene,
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
    this.scenePass.setMRT(
      blended(mrt({ output, normal: directions, glow: unlit }), 'normal', 'glow'),
    );

    this.reflection = new Reflection(this.renderer, scene, camera);

    this.edges = rtt(this.buildEdgeNode(false), 1, 1, nearest);
    this.edgesWithShafts = rtt(this.buildEdgeNode(true), 1, 1, nearest);

    // The glow picture is blurred across, then down. It is smoothed when
    // read, so the halo can be soft over the scaled-up picture.
    const smooth = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    const glowTexture = this.scenePass.getTextureNode('glow');
    const blur = (weights: readonly number[]) => {
      const across = rtt(
        this.buildBlurNode((at) => glowTexture.sample(at), 1, 0, weights),
        1,
        1,
        smooth,
      );
      const both = rtt(
        this.buildBlurNode((at) => across.sample(at), 0, 1, weights),
        1,
        1,
        smooth,
      );
      this.glowPasses.push(across, both);
      return both;
    };
    this.glowBlurred = { full: blur(BLUR_FULL), short: blur(BLUR_SHORT) };

    this.pipeline = new THREE.RenderPipeline(this.renderer, this.buildUpscaleNode());
  }

  get glow(): GlowMode {
    return this.glowMode;
  }

  get shafts(): boolean {
    return this.shaftsOn;
  }

  get glowReach(): GlowReach {
    return this.reach;
  }

  /** Switching any of these rebuilds the final step, so what is off costs nothing. */
  setEffects(glow: GlowMode, shafts: boolean, reach: GlowReach = this.reach): void {
    if (glow === this.glowMode && shafts === this.shaftsOn && reach === this.reach) return;
    this.glowMode = glow;
    this.shaftsOn = shafts;
    this.reach = reach;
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

  /** How large a game pixel is against one of the usual view: over 1 when the player has come nearer. */
  get nearer(): number {
    return this.size.scale / chooseScale(this.bufferSize.x, this.bufferSize.y);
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
    // Lay the canvas out at exactly its own pixel count. Left to fill the
    // window, a phone browser can stretch it by a fraction when its address
    // bar shows or hides, and game pixels stop being square.
    const canvas = this.renderer.domElement;
    canvas.style.width = `${this.bufferSize.x / devicePixelRatio}px`;
    canvas.style.height = `${this.bufferSize.y / devicePixelRatio}px`;

    return this.fit();
  }

  /** The scale of the wider view if it may draw `most` times the pixels, and the usual one. */
  scales(most: number): { usual: number; wide: number } {
    const usual = chooseScale(this.bufferSize.x, this.bufferSize.y);
    return { usual, wide: chooseWideScale(usual, most) };
  }

  /**
   * Shows more or less of the world at another whole scale, or the usual view
   * again. Returns the new low-resolution size.
   */
  setScale(scale: number | undefined): InternalSize {
    if (scale === this.askedScale) return this.size;
    this.askedScale = scale;
    return this.fit();
  }

  /** Sizes every small picture for the screen and the scale. */
  private fit(): InternalSize {
    const { x, y } = this.bufferSize;
    this.size = chooseInternalSize(x, y, this.askedScale);
    this.scenePass.internalWidth = this.size.width;
    this.scenePass.internalHeight = this.size.height;
    for (const picture of [this.edges, this.edgesWithShafts, ...this.glowPasses]) {
      picture.setSize(this.size.width, this.size.height);
    }

    this.reflection.setSize(this.size.width, this.size.height);

    this.internalSize.value.set(this.size.width, this.size.height);
    this.screenSize.value.copy(this.bufferSize);
    this.scale.value = this.size.scale;
    return this.size;
  }

  /**
   * Makes the shaders of something before it is shown, beside the game and not
   * in its way: a graphics card takes a second or more over a new kind of
   * surface, and nothing is drawn while it is asked for one in a frame. Whoever
   * asks keeps the thing hidden until this is done.
   */
  prepare(thing: THREE.Object3D): Promise<void> {
    const kinds = new Set<string>();
    thing.traverse((part) => {
      if (part instanceof THREE.Mesh) kinds.add(kindOf(part, this.reflections));
    });
    if ([...kinds].some((kind) => !this.prepared.has(kind))) {
      // Three.js makes one thing at a time: two at once would undo each other's settings.
      this.preparing = this.preparing.then(() => this.makeBoth(thing));
      for (const kind of kinds) {
        if (!this.prepared.has(kind)) this.prepared.set(kind, this.preparing);
      }
    }
    // A hundredth cottage waits for no more than what the first one asked for.
    return Promise.all([...kinds].map((kind) => this.prepared.get(kind))).then(() => {});
  }
  /** The kinds of surface asked for so far, and when each is ready. */
  private readonly prepared = new Map<string, Promise<void>>();
  private preparing: Promise<void> = Promise.resolve();

  /** For the picture of the world, and for the mirrored one where that is drawn. */
  private async makeBoth(thing: THREE.Object3D): Promise<void> {
    const { renderer, scenePass } = this;
    try {
      await this.make(thing, () => {
        renderer.setRenderTarget(scenePass.renderTarget);
        renderer.setMRT(scenePass.getMRT());
        return renderer.compileAsync(thing, this.camera, this.scene);
      });
      if (this.reflections) await this.make(thing, () => this.reflection.prepare(thing));
    } catch {
      // What cannot be made ahead is made as it is first drawn, as ever.
    }
  }

  /** Up to its first wait `compile` takes note of all that it needs, and of the thing as it is then. */
  private make(thing: THREE.Object3D, compile: () => Promise<void>): Promise<void> {
    // What is hidden or off the picture would be passed over.
    const was: [THREE.Object3D, boolean, boolean][] = [];
    thing.traverse((part) => {
      was.push([part, part.visible, part.frustumCulled]);
      part.visible = true;
      part.frustumCulled = false;
    });
    const done = compile();
    this.clearTarget();
    for (const [part, visible, culled] of was) {
      part.visible = visible;
      part.frustumCulled = culled;
    }
    return done;
  }

  /** Drawing starts from the screen. Shaders made ahead leave the world's own picture set between two steps. */
  private clearTarget(): void {
    this.renderer.setRenderTarget(null);
    this.renderer.setMRT(null);
  }

  /** `offset` is what the camera snap removed, in game pixels. */
  render(offset: THREE.Vector2): void {
    this.clearTarget();
    this.offset.value.copy(offset);
    this.depthRange.value = this.camera.far - this.camera.near;
    this.cameraNear.value = this.camera.near;
    this.cameraWorld.value.copy(this.camera.matrixWorld);
    this.skyward.value.set(0, 1, 0).transformDirection(this.camera.matrixWorldInverse);
    this.viewMetres.value.set(
      this.camera.right - this.camera.left,
      this.camera.top - this.camera.bottom,
    );
    this.updateShafts();
    if (this.reflections) this.reflection.render(this.unreflected);
    this.pipeline.render();
  }

  /**
   * Draws the whole frame once more, for measuring what a frame costs.
   * Three.js draws the scene only once in a frame however often `render` is
   * called, and after that repeats just the last step. Moving its frame count
   * on makes it draw everything again. The count is internal to Three.js;
   * if it is ever not there this gives false, so a measurement can say so.
   */
  renderAgain(offset: THREE.Vector2): boolean {
    const nodes = (this.renderer as unknown as { _nodes?: { nodeFrame?: { update?: () => void } } })
      ._nodes;
    const frame = nodes?.nodeFrame;
    if (typeof frame?.update !== 'function') return false;
    frame.update();
    this.render(offset);
    return true;
  }

  /**
   * Works out which way rays slant and keeps them fixed to the world.
   *
   * Rays lean toward the side of the screen the light comes from. The lean is
   * the light's true angle on screen, held between two limits so rays never
   * stand upright like pillars.
   */
  private updateShafts(): void {
    const e = this.camera.matrixWorld.elements;
    const [rx = 1, ry = 0, rz = 0, , ux = 0, uy = 1, uz = 0] = e;
    const light = this.lightDirection;
    // How far light travels to the right and down the screen as it falls.
    const right = -(light.x * rx + light.y * ry + light.z * rz);
    const down = light.x * ux + light.y * uy + light.z * uz;
    const lean = Math.abs(Math.atan2(right, Math.max(down, 0.0001)));
    // A rainbow shows at noon too, so its rays keep to one side while it lasts.
    const bow = this.rainbow.value;
    if (lean > LEAN_FADE * 0.25 && bow === 0) this.shaftSide = right >= 0 ? 1 : -1;
    const leaning = bow === 0 || Math.sign(right) === this.shaftSide ? lean : 0;
    const tilt = this.shaftSide * Math.min(LEAN_MOST, Math.max(LEAN_LEAST, leaning));
    const alongX = Math.sin(tilt);
    const alongY = -Math.cos(tilt);
    this.shaftAlong.value.set(alongX, alongY);
    this.shaftFade.value = Math.max(bow, Math.min(1, lean / LEAN_FADE));

    const placeX = (e[12] ?? 0) * rx + (e[13] ?? 0) * ry + (e[14] ?? 0) * rz;
    const placeY = (e[12] ?? 0) * ux + (e[13] ?? 0) * uy + (e[14] ?? 0) * uz;
    const last = this.lastCameraPlace;
    const movedX = placeX - last.x;
    const movedY = placeY - last.y;
    // A turn of the camera or a jump to somewhere new is not a walk; leave the rays where they are.
    if (Math.hypot(movedX, movedY) < 2) {
      this.shaftSlide.value += movedX * -alongY + movedY * alongX;
    }
    last.set(placeX, placeY);
    this.cameraPlace.value.set(placeX, placeY);
  }

  /** One pass of a blur along one direction, in whole game pixels. */
  private buildBlurNode(
    read: (at: THREE.Node<'vec2'>) => THREE.Node<'vec4'>,
    x: number,
    y: number,
    weights: readonly number[],
  ) {
    return Fn(() => {
      const texel = vec2(x, y).div(this.internalSize);
      let total: THREE.Node<'vec3'> = read(uv()).rgb.mul(weights[0] ?? 1);
      for (let i = 1; i < weights.length; i++) {
        const weight = weights[i] ?? 0;
        const step = texel.mul(i);
        total = total
          .add(read(uv().add(step)).rgb.mul(weight))
          .add(read(uv().sub(step)).rgb.mul(weight));
      }
      return vec4(total, 1);
    })();
  }

  private buildEdgeNode(withShafts: boolean) {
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
      let shapesAbout: THREE.Node<'float'> = float(1);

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

        if (BEHIND !== 'round') {
          shapesAbout = shapesAbout.mul(step(OUTLINE.shape - 0.5, length(neighbourNormal)));
        }
        dropBehind = dropBehind.add(clamp(further, 0, 1000));

        // A direction that says more than one is longer, which must not count as facing away.
        const turnsAway = float(1).sub(dot(normal, neighbourNormal)).max(0);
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
      // What asks for another outline than the dark one has no lit edges either (`outline.ts`).
      const kind = length(normal);
      const isPlain = step(kind, (OUTLINE.dark + OUTLINE.none) / 2);
      const isLight = step((OUTLINE.none + OUTLINE.light) / 2, kind);
      const isRaisedEdge = step(0.1, raisedEdge).mul(isPlain);

      const brightness = mix(
        float(1).add(isRaisedEdge.mul(this.highlightStrength)),
        float(1).add(isLight.mul(LIGHT_RIM)).sub(isPlain.mul(this.outlineStrength)),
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
      // Lying mist: wide ribbons with stepped edges, torn where the noise is thin.
      const ribbon = mx_noise_float(
        vec3(
          world.xz.add(this.seconds.mul(vec2(0.2, 0.07))).mul(vec2(0.05, 0.13)),
          this.seconds.mul(0.018),
        ),
      ).add(
        mx_noise_float(world.xz.add(this.seconds.mul(vec2(0.12, 0.2))).mul(vec2(0.2, 0.42))).mul(
          0.32,
        ),
      );
      const nearClear = world.xz.sub(this.fogCentre).length().sub(MIST_CLEAR);
      const poolClear = world.xz.sub(this.mistClear.xy).length().sub(this.mistClear.z);
      const open = nearClear.min(poolClear).div(MIST_FADE).clamp(0, 1);
      const thickness = ribbon
        .add(0.42)
        .mul(open)
        .mul(MIST_STEPS)
        .add(bayerThreshold().mul(0.45))
        .floor()
        .div(MIST_STEPS)
        .clamp(0, 1);
      const lying = step(0.05, lowness).mul(lowness.mul(0.5).add(0.5)).mul(thickness);
      const mist = mix(layers.mul(patches), lying, this.mistLying).mul(this.mistAmount);
      // --- The line of the light of Old Daylight ---
      const { middle, reach, share, kept } = LIGHT_LINE;
      const fromLight = vec2(world.x.sub(middle.x).mul(middle.z), world.z.sub(middle.y)).length();
      const past = fromLight.sub(reach);
      let isKept: THREE.Node<'float'> = float(0);
      for (const spot of kept)
        isKept = isKept.max(step(world.xz.sub(spot.xy).length(), spot.z.sub(0.01)));
      // The sea has a colour of its own out there, and is no part of it.
      const isPast = step(0.18, world.y).mul(step(0.5, share)).mul(float(1).sub(isKept));
      // In two flat steps, and on its edge one bright line.
      const greys = step(0, past).mul(0.52).add(step(1.5, past).mul(0.32)).mul(isPast);
      const isLine = step(-0.32, past).mul(step(past, 0)).mul(isPast);
      const plain = color.rgb.dot(vec3(0.3, 0.59, 0.11));
      const greyed = mix(color.rgb, vec3(0.8, 0.83, 0.9).mul(plain), greys);
      const inLight = mix(
        greyed,
        vec3(1, 0.8, 0.34).mul(plain.mul(0.5).add(0.62)),
        isLine.mul(0.8),
      );
      const misted = mix(inLight, this.mistColor, mist);

      // --- Rain ---
      // Single pixels flash where drops land, on ground, roofs and sea alike.
      // Each belongs to the world, so they hold still as the camera moves.
      const drop = viewPosition.xy.add(this.cameraPlace).mul(PIXELS_PER_METRE).add(0.25).floor();
      const patter = drop
        .dot(vec2(12.9898, 78.233))
        .add(this.seconds.mul(PATTER_RATE).floor().mod(97).mul(37.719))
        .sin()
        .mul(43758.5453)
        .fract();
      // Strictly under, as some come out at exactly 0 and would land with no rain.
      const lands = float(1)
        .sub(step(this.rain.mul(PATTER_PER_THOUSAND / 1000), patter))
        .mul(step(0.85, dot(normal, this.skyward)))
        // Not under a roof of leaf, nor where it never rains.
        .mul(unsheltered(world.xz, world.y));

      // --- Fog ---
      const billow = mx_noise_float(
        vec3(world.xz.mul(0.12).add(this.seconds.mul(vec2(0.03, 0.02))), this.seconds.mul(0.02)),
      );
      const away = world.xz.sub(this.fogCentre).length().add(billow.mul(3));
      const thick = away
        .div(this.fogReach)
        .sub(FOG_CLEAR)
        .div(FOG_FULL - FOG_CLEAR)
        .clamp(0, 1)
        .mul(FOG_STEPS)
        .add(bayerThreshold())
        .floor()
        .div(FOG_STEPS)
        .clamp(0, 1)
        .mul(this.fogAmount)
        .mul(FOG_MOST);

      // --- Light shafts ---
      let shaft: THREE.Node<'vec3'> = vec3(0, 0, 0);
      let lift: THREE.Node<'vec3'> = vec3(1, 1, 1);
      if (withShafts) {
        // Rays are laid over the finished picture by where a pixel is on
        // screen, not by what is drawn there, so they hang in the air in
        // front of everything like light in haze.
        const onScreen = viewPosition.xy;
        const along = onScreen.dot(this.shaftAlong);
        const sideways = onScreen.dot(vec2(this.shaftAlong.y.negate(), this.shaftAlong.x));
        // Rays start narrow at the edge they enter by and widen as they go.
        const across = sideways.div(along.mul(SHAFT_FAN).add(1)).add(this.shaftSlide);

        /**
         * One set of rays, at most one in each strip of the given width: how
         * bright this pixel is, and the colour of its band in a rainbow.
         */
        const rays = (strip: number, narrow: number, wide: number, salt: number) => {
          const place = across.div(strip);
          const index = place.floor();
          const random = (n: number): THREE.Node<'float'> =>
            index
              .mul(12.9898)
              .add(salt + n * 78.233)
              .sin()
              .mul(43758.5453)
              .fract();
          const half = mix(float(narrow), float(wide), random(1)).mul(
            this.rainbow.mul(RAINBOW_WIDER).add(1),
          );
          const centre = mix(half, half.negate().add(strip), random(2));
          const aside = place.fract().mul(strip).sub(centre);
          const off = aside.abs();
          // A bright core with a dimmer edge either side, so the ray looks soft.
          const core = step(off, half)
            .mul(0.5)
            .add(step(off, half.mul(0.45)).mul(0.5).max(this.rainbow.mul(0.35)))
            .mul(step(off, half));
          const band = aside
            .div(half)
            .add(1)
            .mul(RAINBOW.length / 2)
            .floor();
          let hue: THREE.Node<'vec3'> = vec3(0, 0, 0);
          RAINBOW.forEach((hex, n) => {
            const { r, g, b } = new THREE.Color(hex);
            hue = hue.add(vec3(r, g, b).mul(step(band.sub(n).abs(), 0.5)));
          });
          // Brightest where it enters the picture, fading to nothing at its end.
          const end = mix(float(SHAFT_END_NEAR), float(SHAFT_END_FAR), random(3));
          const reach = end.sub(along).div(SHAFT_FADE).clamp(0, 1);
          // Each ray comes and goes on its own, as gaps in the cloud would.
          const life = this.seconds
            .mul(SHAFT_RATE)
            .add(random(4).mul(Math.PI * 2))
            .sin()
            .sub(mix(float(SHAFT_REST), float(RAINBOW_REST), this.rainbow))
            .mul(3)
            .clamp(0, 1);
          // Four levels of brightness with hard edges, like the rest of the picture.
          return { light: core.mul(reach).mul(4).add(0.5).floor().div(4).mul(life), hue };
        };
        const broad = rays(3.6, 0.3, 0.8, 0);
        const fine = rays(2.1, 0.1, 0.22, 31.7);
        // The fine rays are too thin to split, and would muddy the bands.
        const fineLight = fine.light.mul(0.6).mul(float(1).sub(this.rainbow));
        const beam = broad.light.add(fineLight).min(1).mul(this.shaftFade);
        const beamColor = mix(this.shaftColor, broad.hue, this.rainbow);
        const haze = mix(float(BEAM_HAZE), float(RAINBOW_HAZE), this.rainbow);

        // Specks of dust twinkle inside the rays. Each belongs to one game
        // pixel of the world, so they hold still as the camera moves.
        const pixel = onScreen.add(this.cameraPlace).mul(PIXELS_PER_METRE).add(0.25).floor();
        const speck = pixel.dot(vec2(12.9898, 78.233)).sin().mul(43758.5453).fract();
        const twinkle = this.seconds
          .mul(1.3)
          .add(speck.mul(4000))
          .sin()
          .mul(1.5)
          .sub(0.4)
          .clamp(0, 1);
        const mote = step(1 - MOTES_PER_THOUSAND / 1000, speck)
          .mul(twinkle)
          .mul(step(0.2, beam));

        shaft = beamColor.mul(beam.mul(haze).add(mote.mul(MOTE_LIGHT))).mul(this.shaftStrength);
        lift = beamColor
          .mul(beam)
          .mul(this.shaftStrength)
          .mul(mix(float(BEAM_LIGHT), float(RAINBOW_LIGHT), this.rainbow))
          .add(1);
      }

      // --- Colour wash for the time of day ---
      // Somebody seen through a wall has a light rim and no other line, whatever is behind them.
      const isShape = BEHIND !== 'round' ? step(OUTLINE.shape - 0.5, kind) : float(0);
      const { r, g, b } = new THREE.Color(SHAPE_RIM);
      const drawn =
        BEHIND !== 'round'
          ? mix(
              misted.mul(brightness),
              mix(vec3(r, g, b), misted.mul(BEHIND === 'fade' ? SHAPE_LIFT : 1), shapesAbout),
              isShape,
            )
          : misted.mul(brightness);
      const wet = drawn.add(lands.mul(misted.mul(0.9).add(0.12)));
      const lit = mix(wet, this.fogColor, thick).mul(lift).add(shaft);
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
      const small = (this.shaftsOn ? this.edgesWithShafts : this.edges).sample(centre);
      // Past the edge of a picture that is opening out it is dim, by the dot
      // pattern on game pixels, in a frame of the screen's own shape.
      const aside = centre.sub(0.5).abs().mul(2);
      const past = aside.x.max(aside.y).sub(this.veil).div(VEIL_BAND);
      const light = mix(float(1), float(VEIL_LIGHT), step(bayerAt(gamePixel), past));
      const picture = vec4(small.rgb.mul(light), small.a);
      if (this.glowMode === 'off') return picture;
      // A soft halo reads the blur between game pixels; a pixel halo reads it
      // at the middle of each one.
      const smoothAt = screenPixel.div(this.scale).add(PAD).add(shift).div(this.internalSize);
      const blurred = this.glowBlurred[this.reach];
      const halo = blurred.sample(this.glowMode === 'soft' ? smoothAt : centre).rgb;
      return vec4(picture.rgb.add(halo.mul(this.glowStrength).mul(light)), picture.a);
    })();
  }
}
