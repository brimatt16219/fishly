import type { AquariumRules, Tank, TankHabitat } from '@fishly/content';
import type { TankView } from '@fishly/shared';
import {
  abs,
  attribute,
  float,
  mx_noise_float,
  positionWorld,
  step,
  uniform,
  vec2,
  vec3,
  vertexColor,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { createRandom } from '../util/random';
import { BED } from './layout';

/**
 * The water in the tanks of a room. A tank is seen into from any side: only
 * the far sides of its water are drawn, painted in the bands of its habitat
 * with light moving over them, and its bed. The near glass is a few pale
 * streaks. Nothing is blended but those, and a room's tanks are one shape
 * for each surface.
 */

/** Bands of the water from the top down: how high each begins, and which colour it is. */
const BANDS = [
  { from: 0.94, color: 'line' },
  { from: 0.62, color: 0 },
  { from: 0.28, color: 1 },
  { from: 0, color: 2 },
] as const;
const WHITE = new THREE.Color(0xffffff);
/** How far a tank's light tints its water, and how bright the water is with one and without. */
const TINTED = 0.4;
const LIT = 1.08;
const UNLIT = 0.86;
/** The most pieces along a bed's longer side. */
const MOST_CELLS = 48;

const seconds = uniform(0);
/** The clock the water in every tank runs by. Set it once a frame. */
export function runTanks(time: number): void {
  seconds.value = time;
}

type FloatNode = THREE.Node<'float'>;

/** The far sides and the bed. `up` is how high a corner is, 0 to 1, and below 0 on the bed. */
function insideMaterial(): THREE.MeshBasicNodeMaterial {
  const material = new THREE.MeshBasicNodeMaterial();
  const up = attribute('up', 'float') as unknown as FloatNode;
  const at = positionWorld;
  // Shafts of light lean across the back, moving slowly.
  const lean = at.x.add(at.z).add(at.y.mul(0.45));
  const shaft = step(0.18, mx_noise_float(vec2(lean.mul(1.4), seconds.mul(0.16))));
  const rays = shaft.mul(step(0.12, up)).mul(0.1);
  // The bright net that ripples throw on the sand.
  const net = step(abs(mx_noise_float(vec3(at.xz.mul(1.5), seconds.mul(0.32)))), 0.045);
  const caustics = net.mul(step(up, 0)).mul(0.2);
  material.colorNode = vertexColor().rgb.mul(float(1).add(rays).add(caustics));
  return material;
}

/** Glints on the water's surface, and the streaks on the glass. */
function overlayMaterial(opacity: number, moving: boolean): THREE.MeshBasicNodeMaterial {
  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = vertexColor().rgb;
  material.opacity = opacity;
  // Counted as see-through so that no outline is drawn round it.
  material.transparent = true;
  material.depthWrite = false;
  if (moving) {
    const at = positionWorld.xz;
    material.maskNode = mx_noise_float(
      vec3(at.mul(vec2(1.6, 3.2)).add(seconds.mul(0.22)), seconds.mul(0.4)),
    ).greaterThan(0.42);
  }
  return material;
}

let materials:
  | { inside: THREE.Material; surface: THREE.Material; glass: THREE.Material }
  | undefined;

/** Corners being gathered for one shape. */
class Quads {
  private readonly positions: number[] = [];
  private readonly colors: number[] = [];
  private readonly ups: number[] = [];

  /** Four corners, anticlockwise as seen from the side that shows. */
  add(corners: readonly (readonly [number, number, number])[], color: THREE.Color, up: number) {
    for (const index of [0, 1, 2, 0, 2, 3]) {
      this.positions.push(...(corners[index] as readonly [number, number, number]));
      this.colors.push(color.r, color.g, color.b);
      this.ups.push(up);
    }
  }

  mesh(material: THREE.Material): THREE.Mesh {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('up', new THREE.Float32BufferAttribute(this.ups, 1));
    geometry.computeVertexNormals();
    return new THREE.Mesh(geometry, material);
  }
}

/** The colours of a tank's water with its light on it. */
function colorsOf(rules: AquariumRules, tank: TankView, habitat: TankHabitat) {
  const light = rules.decor.find((entry) => entry.id === tank.places.light[0]);
  const tint = new THREE.Color(light?.tint ?? 0xffffff).lerp(WHITE, 1 - TINTED);
  const strength = light ? LIT : UNLIT;
  const lit = (hex: number): THREE.Color =>
    new THREE.Color(hex).multiply(tint).multiplyScalar(strength);
  const water = habitat.colors.water.map(lit);
  const [top = WHITE] = water;
  return {
    water,
    line: top.clone().lerp(WHITE, 0.55),
    bed: lit(habitat.colors.bed),
    bedDark: lit(habitat.colors.bedDark),
  };
}

/** The water of these tanks, as three shapes. `views` are those of one room. */
export function buildTankWater(
  rules: AquariumRules,
  views: readonly { tank: Tank; view: TankView }[],
): THREE.Group {
  materials ??= {
    inside: insideMaterial(),
    surface: overlayMaterial(0.55, true),
    glass: overlayMaterial(0.2, false),
  };
  const inside = new Quads();
  const surface = new Quads();
  const glass = new Quads();
  for (const { tank, view } of views) {
    const habitat = rules.habitats.find((entry) => entry.id === view.habitat) ?? rules.habitats[0];
    if (!habitat) continue;
    const colors = colorsOf(rules, view, habitat);
    const [width, depth, height] = tank.size;
    const x0 = tank.x - width / 2;
    const x1 = tank.x + width / 2;
    const z0 = tank.z - depth / 2;
    const z1 = tank.z + depth / 2;
    const foot = tank.stand;
    let above = 1;
    for (const { from, color } of BANDS) {
      const paint = color === 'line' ? colors.line : (colors.water[color] ?? WHITE);
      const [y0, y1] = [foot + from * height, foot + above * height];
      const middle = (from + above) / 2;
      // Each side faces inward, so those nearest the camera are not drawn.
      inside.add(
        [
          [x0, y0, z0],
          [x1, y0, z0],
          [x1, y1, z0],
          [x0, y1, z0],
        ],
        paint,
        middle,
      );
      inside.add(
        [
          [x1, y0, z1],
          [x0, y0, z1],
          [x0, y1, z1],
          [x1, y1, z1],
        ],
        paint,
        middle,
      );
      inside.add(
        [
          [x0, y0, z1],
          [x0, y0, z0],
          [x0, y1, z0],
          [x0, y1, z1],
        ],
        paint,
        middle,
      );
      inside.add(
        [
          [x1, y0, z0],
          [x1, y0, z1],
          [x1, y1, z1],
          [x1, y1, z0],
        ],
        paint,
        middle,
      );
      above = from;
    }
    // The bed, in patches of two shades.
    const cell = Math.max(0.24, Math.max(width, depth) / MOST_CELLS);
    const [columns, rows] = [Math.round(width / cell), Math.round(depth / cell)];
    const random = createRandom(columns * 97 + rows);
    const bed = foot + BED;
    let run = 0;
    let dark = false;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) {
        if (run-- <= 0) {
          dark = random() < 0.3;
          run = 1 + Math.floor(random() * 4);
        }
        const [a, b] = [x0 + (i * width) / columns, x0 + ((i + 1) * width) / columns];
        const [c, d] = [z0 + (j * depth) / rows, z0 + ((j + 1) * depth) / rows];
        inside.add(
          [
            [a, bed, d],
            [b, bed, d],
            [b, bed, c],
            [a, bed, c],
          ],
          dark ? colors.bedDark : colors.bed,
          -1,
        );
      }
    }
    const top = foot + height - 0.05;
    surface.add(
      [
        [x0, top, z1],
        [x1, top, z1],
        [x1, top, z0],
        [x0, top, z0],
      ],
      WHITE,
      1,
    );
    // Two slanting streaks on each side of the glass, one broad and one thin.
    for (const [share, wide] of [
      [0.16, 0.34],
      [0.34, 0.1],
    ] as const) {
      const rise = height * 0.86;
      const lean = rise * 0.35;
      const low = foot + height * 0.07;
      const streak = (at: (along: number, y: number) => [number, number, number], span: number) => {
        const a = share * span;
        const w = Math.min(wide * height * 0.6, span * 0.2);
        glass.add(
          [at(a, low), at(a + w, low), at(a + w + lean, low + rise), at(a + lean, low + rise)],
          WHITE,
          1,
        );
      };
      streak((along, y) => [x0 + along, y, z1 + 0.02], width);
      streak((along, y) => [x1 - along, y, z0 - 0.02], width);
      streak((along, y) => [x1 + 0.02, y, z1 - along], depth);
      streak((along, y) => [x0 - 0.02, y, z0 + along], depth);
    }
  }
  const group = new THREE.Group();
  const glints = surface.mesh(materials.surface);
  const streaks = glass.mesh(materials.glass);
  glints.renderOrder = 1;
  streaks.renderOrder = 2;
  group.add(inside.mesh(materials.inside), glints, streaks);
  return group;
}
