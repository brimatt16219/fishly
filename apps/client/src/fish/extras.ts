import type { Companion, SkinPicture } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { FillFish } from './build';
import type { FishDesign } from './design';
import { eyeSpots, type Point, Spine, skinAt } from './shape';
import { Surface } from './surface';
import type { Dressed } from './variant';

/**
 * What a fish has besides a body, parts and things to wear (`packages/content/src/skinTypes.ts`):
 * a picture on its skin, and smaller animals that go along with it.
 */

/** How far a picture stands off the skin, so that the skin never shows through it. */
const OFF_SKIN = 1.03;
/** How much light the pixels of a picture that glows give off. */
const PICTURE_GLOW = 0.6;

/** Lays a picture on both flanks. Its colours are its own, whatever the fish wears. */
export function addPicture(
  surface: Surface,
  design: FishDesign,
  { rows, inks, from, to, top = 0.28, bottom = 0.74, glows }: SkinPicture,
  zAt: (t: number) => number,
): void {
  const wide = Math.max(...rows.map((row) => row.length));
  const colors = new Map(
    Object.entries(inks).map(([letter, ink]) => [letter, new THREE.Color(ink)] as const),
  );
  for (const side of [1, -1] as const) {
    const corner = (column: number, row: number): Point => {
      // Left to right as it is read: towards the tail on its left side, towards the nose on its right.
      const share = side > 0 ? column / wide : 1 - column / wide;
      const t = from + (to - from) * share;
      const down = top + ((bottom - top) * row) / rows.length;
      const [x, y] = skinAt(design, t, down * Math.PI);
      return [side * x * OFF_SKIN, y * OFF_SKIN, zAt(t)];
    };
    rows.forEach((row, r) => {
      [...row].forEach((letter, c) => {
        const ink = colors.get(letter);
        if (!ink) return;
        surface.quad(
          corner(c, r),
          corner(c + 1, r),
          corner(c + 1, r + 1),
          corner(c, r + 1),
          ink,
          [side, 0, 0],
          glows ? PICTURE_GLOW : 0,
        );
      });
    });
  }
}

/** Part of another surface, where a smaller animal is built as if it were alone. */
class Beside extends Surface {
  constructor(
    private readonly whole: Surface,
    private readonly placed: (point: Point) => Point,
  ) {
    super(placed, () => ({ along: 0, sway: 0, flap: 0 }));
  }

  /** The turning towards `outward` is done here, in the smaller animal's own frame. */
  protected override lay(a: Point, b: Point, c: Point, color: THREE.Color, lit: number): void {
    this.whole.triangle(this.placed(a), this.placed(b), this.placed(c), color, undefined, lit);
  }
}

const PLAIN = {
  depth: 0.34,
  girth: 0.6,
  peak: 0.38,
  snout: 0.45,
  stalk: 0.24,
  belly: 0.52,
  tail: { shape: 'fork', length: 0.24, spread: 0.18 },
  dorsal: { shape: 'sail', from: 0.34, to: 0.66, height: 0.12 },
  anal: { shape: 'low', from: 0.6, to: 0.84, height: 0.07 },
  pectoral: 0.14,
  pelvic: 0,
  eye: 0.3,
} as const;

/** A smaller animal beside the fish, in its own colours. What the fish wears it does not. */
export function addCompany(
  surface: Surface,
  design: FishDesign,
  dressed: Dressed,
  { size, at, up, out = 0, colors: own, twin, look = {}, tilt = 0, back }: Companion,
  fill: FillFish,
): void {
  const colors = own ?? dressed.colors;
  const small: FishDesign = {
    ...(twin ? design : { ...PLAIN, pattern: { kind: 'none', color: colors.back, amount: 0 } }),
    ...look,
    id: `${design.id}+`,
    name: '',
    colors,
    length: design.length * size,
  };
  const spine = new Spine(small);
  const middle: Point = [out * design.length, up * design.length, design.length * (0.5 - at)];
  const angle = (-tilt * Math.PI) / 180;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const way = back ? -1 : 1;
  const beside = new Beside(surface, (point) => {
    const [x, y, z] = spine.place(point);
    return [
      middle[0] + way * x,
      middle[1] + y * cos - z * sin,
      middle[2] + way * (y * sin + z * cos),
    ];
  });
  // One of the same kind is painted as the fish is; any other keeps the colours it was given.
  const painted: Dressed = twin
    ? { ...dressed, colors, wears: [] }
    : {
        ...dressed,
        colors,
        mark: small.pattern.color,
        paint: (hex) => hex,
        patches: [],
        wears: [],
      };
  fill(beside, small, painted, spine);
  // An eye of one dark pixel, for more would not be seen.
  const eye = new THREE.Color(colors.eye);
  const half = (small.eye * small.length * small.depth) / 2;
  const tall = small.eyesAt?.shut ? half * 0.35 : half;
  for (const { at: spot, side } of eyeSpots(small)) {
    const x = spot[0] + side * half * 0.5;
    beside.quad(
      [x, spot[1] - tall, spot[2] - half],
      [x, spot[1] + tall, spot[2] - half],
      [x, spot[1] + tall, spot[2] + half],
      [x, spot[1] - tall, spot[2] + half],
      eye,
      [side, 0, 0],
    );
  }
}
