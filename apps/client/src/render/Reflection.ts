import { mrt, output } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { blended, unlit } from './glow';
import { placeMirrorCamera } from './mirror';

/**
 * The cut sits this far under the still surface, so that a post still has a
 * reflection to stand on when a wave trough passes it.
 */
const CUT_BELOW = 0.05;

/**
 * Draws the world upside down as the sea would mirror it, into a small
 * picture the water then reads. Used on high quality only: it draws
 * everything above the water a second time.
 *
 * The picture has the same size as the game picture and is drawn by a camera
 * that mirrors the snapped game camera, so each of its pixels lies exactly
 * over one game pixel and reflections stay as stable as the things they
 * reflect. Where nothing is reflected the picture is left empty, and the
 * water shows the sky's colour as before.
 */
export class Reflection {
  /** What is reflected: its colour, and how much of it is glow. */
  readonly color: THREE.Texture;
  readonly glow: THREE.Texture;

  /**
   * Shadow pictures that are not drawn again for the mirrored picture. The
   * mirrored picture uses the one from the frame before, which is a second
   * full drawing of the world saved for a shadow that is one frame late in
   * reflections only.
   */
  readonly shadows: THREE.LightShadow[] = [];

  /** Height of the still water that mirrors, in metres: 0 for the sea. */
  level = 0;

  private readonly target: THREE.RenderTarget;
  private readonly camera = new THREE.OrthographicCamera();
  // Glowing things write a second picture; without one to write into they
  // cannot be drawn at all.
  private readonly outputs = blended(mrt({ output, glow: unlit }), 'glow');
  private readonly clearColor = new THREE.Color();

  constructor(
    private readonly renderer: THREE.WebGPURenderer,
    private readonly scene: THREE.Scene,
    private readonly gameCamera: THREE.OrthographicCamera,
  ) {
    this.target = new THREE.RenderTarget(1, 1, {
      count: 2,
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
    const [color, glow] = this.target.textures;
    if (!color || !glow) throw new Error('The mirrored picture needs two layers');
    color.name = 'output';
    glow.name = 'glow';
    this.color = color;
    this.glow = glow;
  }

  setSize(width: number, height: number): void {
    this.target.setSize(width, height);
  }

  /** Sets the renderer to draw into the mirrored picture and has shaders made for something in it (`PixelPipeline.prepare`). */
  prepare(thing: THREE.Object3D): Promise<void> {
    this.renderer.setMRT(this.outputs);
    this.renderer.setRenderTarget(this.target);
    return this.renderer.compileAsync(thing, this.camera, this.scene);
  }

  /** Draws the mirrored picture. `hidden` is left out of it, such as the sea itself. */
  render(hidden: readonly THREE.Object3D[]): void {
    const { renderer, scene } = this;
    placeMirrorCamera(
      this.gameCamera,
      this.camera,
      this.level,
      CUT_BELOW,
      renderer.coordinateSystem,
    );

    const shown = hidden.map((object) => object.visible);
    for (const object of hidden) object.visible = false;
    // No backdrop, so that empty parts of the picture stay empty.
    const background = scene.background;
    scene.background = null;
    renderer.getClearColor(this.clearColor);
    const clearAlpha = renderer.getClearAlpha();
    renderer.setClearColor(0x000000, 0);
    const target = renderer.getRenderTarget();
    const outputs = renderer.getMRT();
    const redrawn = this.shadows.map((shadow) => shadow.autoUpdate);
    for (const shadow of this.shadows) shadow.autoUpdate = false;

    renderer.setMRT(this.outputs);
    renderer.setRenderTarget(this.target);
    renderer.render(scene, this.camera);

    this.shadows.forEach((shadow, index) => {
      shadow.autoUpdate = redrawn[index] ?? true;
    });
    renderer.setRenderTarget(target);
    renderer.setMRT(outputs);
    renderer.setClearColor(this.clearColor, clearAlpha);
    scene.background = background;
    hidden.forEach((object, index) => {
      object.visible = shown[index] ?? true;
    });
  }
}
