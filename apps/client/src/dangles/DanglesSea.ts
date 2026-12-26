import type { DanglesRules } from '@fishly/content';
import { SEA } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { boxPaint, painted } from '../placetest/boxes';

/** From this near it is there. */
const WITHIN = 210;
/** How high the falling water is drawn, out of the picture. */
const TALL = 48;
const PIECE = 1.6;
const RUNS = 8;
const WATER: readonly Paint[] = ['choirFoam', 'spongeGlass', 'poolFilm'];
const PIXEL = 1 / 16;
/** The five isles by their shadows: from the middle of the place, how large, and how far each swings. */
const SHADES = [
  { x: 40, z: 22, size: 15, trees: 4 },
  { x: -42, z: 38, size: 11, trees: 3 },
  { x: -46, z: -30, size: 11, trees: 2 },
  { x: 26, z: -48, size: 10, trees: 3 },
  { x: -4, z: 60, size: 6, trees: 1 },
] as const;
/** Where water comes down though it does not rain. */
const FALLS = [
  { x: 38, z: 8, wide: 0.7 },
  { x: -30, z: 24, wide: 0.9 },
  { x: -28, z: -24, wide: 0.6 },
  { x: 20, z: -34, wide: 0.7 },
] as const;

/** The outline of an isle from below, with trees along its far side. */
function outlineOf(size: number, trees: number): THREE.BufferGeometry {
  const spots: THREE.Vector2[] = [];
  const count = 26;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const reach = size * (1 + Math.sin(i * 2.3) * 0.05);
    const at = new THREE.Vector2(Math.cos(angle) * reach, Math.sin(angle) * reach);
    spots.push(at);
    // A crown on a stem that stands out over the edge.
    if (i % 3 === 1 && i / 3 < trees) {
      const tip = (far: number, side: number): THREE.Vector2 =>
        new THREE.Vector2(
          Math.cos(angle) * (reach + far) - Math.sin(angle) * side,
          Math.sin(angle) * (reach + far) + Math.cos(angle) * side,
        );
      const crown: [number, number][] = [
        [1.6, -0.25],
        [1.8, -1.2],
        [3, -1.5],
        [4.1, -0.7],
        [4.1, 0.7],
        [3, 1.5],
        [1.8, 1.2],
        [1.6, 0.25],
        [0, 0.3],
      ];
      spots.push(...crown.map(([far, side]) => tip(far, side)));
    }
  }
  const geometry = new THREE.ShapeGeometry(new THREE.Shape(spots));
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/**
 * What the sea has of the Dangles: shadows of isles that swing slowly though there is
 * nothing over them, columns of falling water with a fish in one now and then, and the
 * bobber, which twitches and goes under as somebody is taken up.
 */
export class DanglesSea {
  readonly group = new THREE.Group();
  private readonly at: { x: number; z: number };
  private bobber: THREE.Object3D | undefined;
  private readonly shades: THREE.Mesh[] = [];
  private readonly columns: { pieces: THREE.Mesh[]; rings: THREE.Mesh[]; fish: THREE.Mesh }[] = [];
  private isBuilt = false;

  constructor(
    private readonly rules: DanglesRules,
    private readonly models: ModelLibrary,
    private readonly ripple: (x: number, z: number) => void,
  ) {
    this.group.name = 'dangles sea';
    this.group.visible = false;
    this.at = SEA.places.find(({ id }) => id === rules.place) ?? { x: 0, z: 0 };
  }

  /** `dip`: how far the bobber is under. `isOut`: the player is out of doors. */
  update(
    seconds: number,
    dark: number,
    player: { x: number; z: number },
    dip: number,
    isOut: boolean,
  ): void {
    const { at } = this;
    this.group.visible = isOut && Math.hypot(player.x - at.x, player.z - at.z) < WITHIN;
    if (!this.group.visible) return;
    this.build();
    if (this.bobber) {
      const idle = Math.sin(seconds * 1.1) * 0.1;
      const y = 0.75 + (dip > 0 ? -dip : idle);
      this.bobber.position.y = Math.round(y / PIXEL) * PIXEL;
      this.bobber.visible = dip < 9.4;
    }
    // By night there is a moon for them too, but a faint one.
    const strength = dark > 0.6 ? 0.16 : 0.3;
    this.shades.forEach((shade, i) => {
      const spot = SHADES[i];
      if (!spot) return;
      (shade.material as THREE.MeshBasicNodeMaterial).opacity = strength;
      const sway = Math.sin(seconds * 0.35 + i * 1.7) * 1.6;
      shade.position.x = at.x + spot.x + Math.round(sway / PIXEL) * PIXEL;
    });
    const step = Math.floor(seconds * RUNS);
    this.columns.forEach(({ pieces, rings, fish }, i) => {
      const spot = FALLS[i];
      if (!spot) return;
      pieces.forEach((piece, k) => {
        const row = Math.floor(k / WATER.length);
        piece.visible = (row + step) % WATER.length === k % WATER.length;
      });
      rings.forEach((ring, k) => {
        ring.visible = Math.floor(step / 2) % rings.length === k;
      });
      const falls = ((seconds + i * 2.3) % 7) / 1.4;
      fish.visible = falls < 1;
      fish.position.y = Math.round(((1 - falls) * TALL) / PIXEL) * PIXEL;
      fish.rotation.y = (step % 8) * (Math.PI / 4);
      if (fish.visible && falls > 0.96) this.ripple(at.x + spot.x, at.z + spot.z);
    });
  }

  private build(): void {
    if (this.isBuilt || !this.models.ready('dangles-bobber')) return;
    this.isBuilt = true;
    const { float } = this.rules;
    this.bobber = this.models.spawn('dangles-bobber');
    this.bobber.position.set(float.x, 0.75, float.z);
    this.group.add(this.bobber);
    for (const { x, z, size, trees } of SHADES) {
      const material = new THREE.MeshBasicNodeMaterial({ transparent: true, opacity: 0.3 });
      material.color.set(PALETTE.serpentDeep);
      material.depthWrite = false;
      material.fog = false;
      const shade = new THREE.Mesh(outlineOf(size, trees), material);
      shade.position.set(this.at.x + x, 0.3, this.at.z + z);
      this.shades.push(shade);
      this.group.add(shade);
    }
    for (const { x, z, wide } of FALLS) {
      const root = new THREE.Group();
      root.position.set(this.at.x + x, 0, this.at.z + z);
      const pieces = Array.from({ length: Math.ceil(TALL / PIECE) }, (_, row) =>
        WATER.map((paint) => {
          const piece = this.block(paint, [wide * (1 - (row % 3) * 0.16), PIECE, wide * 0.7]);
          // A fall is never quite straight.
          piece.position.set((row % 2) * 0.0625, (row + 0.5) * PIECE, 0);
          return piece;
        }),
      ).flat();
      const rings = [1.1, 1.6, 2.2].map((reach) => {
        const geometry = new THREE.RingGeometry(reach * wide - 0.16, reach * wide + 0.1, 14);
        geometry.rotateX(-Math.PI / 2);
        const material = new THREE.MeshBasicNodeMaterial();
        material.color.set(PALETTE.choirFoam);
        const ring = new THREE.Mesh(geometry, material);
        ring.position.y = 0.32;
        return ring;
      });
      const fish = this.block('coralOrange', [0.4, 0.4, 0.8]);
      root.add(...pieces, ...rings, fish);
      this.columns.push({ pieces, rings, fish });
      this.group.add(root);
    }
  }

  private block(paint: Paint, size: readonly [number, number, number]): THREE.Mesh {
    return new THREE.Mesh(painted(new THREE.BoxGeometry(...size), PALETTE[paint]), boxPaint());
  }
}
