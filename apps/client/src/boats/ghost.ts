import type { Boat } from '@fishly/content';
import {
  abs,
  bool,
  dot,
  Fn,
  float,
  floor,
  length,
  max,
  normalView,
  normalWorld,
  positionLocal,
  select,
  sin,
  smoothstep,
  time,
  uv,
  vec3,
  vertexColor,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { ToonMaterial } from '../render/toon';

/** What a ghost ship is made of, from its darkest side to its brightest edge. */
const SHADES = ['#0f3f55', '#17667a', '#2b9a9a', '#6ad8c0', '#d8fff0'] as const;
/** The light that it lays on the water, near and farther off. */
const GLOW = '#5ff0c8';
/** Metres over the water in which the hull comes to an end, and only a scatter of pixels is left. */
const ENDS = 0.42;

const paint = (color: string): THREE.Node<'vec3'> => {
  const { r, g, b } = new THREE.Color(color);
  return vec3(r, g, b);
};

/**
 * What a ghost is painted with, in five flat steps from its darkest side to its
 * brightest edge, whatever the hour: no lamp and no sun changes it.
 */
export function ghostly(shades: readonly string[]): THREE.Node<'vec3'> {
  return Fn(() => {
    const own = vertexColor().rgb;
    const pale = own.r.add(own.g).add(own.b).div(3);
    // Lit from over one's shoulder, and brightest where it turns away: that is what shines.
    const lit = max(dot(normalWorld, vec3(0.35, 0.8, 0.48)), 0);
    const edge = float(1).sub(abs(normalView.z));
    const breath = sin(time.mul(0.9)).mul(0.03);
    const bright = pale
      .mul(0.4)
      .add(lit.mul(lit).mul(0.52))
      .add(edge.mul(edge).mul(0.34))
      .add(breath);
    const step = floor(bright.mul(shades.length)).clamp(0, shades.length - 1);
    return shades
      .slice(1)
      .reduce(
        (under, shade, at) => select(step.greaterThan(at + 0.5), paint(shade), under),
        paint(shades[0] ?? '#000000'),
      );
  })() as unknown as THREE.Node<'vec3'>;
}

/**
 * A ghost ship: whole and solid, in a few steps of cold blue-green that no lamp and
 * no sun changes, so that it shines by night. Only its foot breaks up, where it does not
 * quite touch the sea. `hides` is what `cutaway` leaves out before the player.
 */
export class GhostShips {
  private readonly surface = new THREE.MeshBasicNodeMaterial();
  private readonly pool = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  private readonly disc = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);

  constructor(hides: THREE.Node<'bool'>) {
    this.surface.colorNode = ghostly(SHADES);
    const there = smoothstep(-0.05, ENDS, positionLocal.y);
    this.surface.maskNode = there.greaterThan(bayerThreshold().mul(0.98)).and(hides.not());
    this.surface.maskShadowNode = bool(false);
    this.surface.side = THREE.DoubleSide;

    // Three flat steps of light, as every glow here has, and no dots.
    const away = length(uv().sub(0.5)).mul(2);
    const swells = sin(time.mul(0.9)).mul(0.04).add(1);
    const within = (reach: number, light: number, past: THREE.Node<'float'>) =>
      select(away.lessThan(swells.mul(reach)), float(light), past) as THREE.Node<'float'>;
    this.pool.colorNode = paint(GLOW);
    this.pool.opacityNode = within(0.6, 0.2, within(0.78, 0.12, within(0.95, 0.06, float(0))));
  }

  /** Makes a ship one. Its lit windows and lanterns keep their own light. */
  haunt(ship: THREE.Object3D, { beam, length: long }: Boat): void {
    ship.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      part.castShadow = false;
      if (part.material instanceof ToonMaterial) part.material = this.surface;
    });
    const pool = new THREE.Mesh(this.disc, this.pool);
    pool.scale.set(beam * 1.5, 1, long * 0.78);
    // Over the crests of the waves, or they would cut it.
    pool.position.y = 0.4;
    pool.renderOrder = 2;
    ship.add(pool);
  }
}
