import type { Season } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { PALETTE, type Paint } from '../models/palette';
import { atCorner, cornerOf, MIDDLE, seasonShift, tuftsNow } from '../quarterholm/seasons';
import table from './seasonPaint.json';

/** How far a colour may be from the palette's, as a file rounds it. */
const NEAR = 0.003;
/** Milliseconds of a frame that go into painting while the seasons change places. */
const MOST_MS = 2.5;
/** Corners looked at between two pauses while a place is built. */
const CORNERS_A_STEP = 6000;

const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
const triple = (paint: string): [number, number, number] => {
  const { r, g, b } = new THREE.Color(PALETTE[paint as Paint]);
  return [r, g, b];
};
/** Each of the paints that change with the season: how a model is painted, and what it is in each. */
const ROLES = Object.entries(table).map(([role, others]) => ({
  from: triple(role),
  to: { spring: triple(role), ...others } as Record<Season, string | number[]>,
}));
for (const { to } of ROLES) {
  for (const season of SEASONS) {
    const paint = to[season];
    if (typeof paint === 'string') to[season] = triple(paint);
  }
}

/** Which of the paints a colour is, or -1. The answers are kept: a place has few colours. */
const known = new Map<number, number>();
function roleOf(r: number, g: number, b: number): number {
  const key = (Math.round(r * 1023) << 20) | (Math.round(g * 1023) << 10) | Math.round(b * 1023);
  let role = known.get(key);
  if (role === undefined) {
    role = ROLES.findIndex(
      ({ from }) =>
        Math.abs(from[0] - r) < NEAR &&
        Math.abs(from[1] - g) < NEAR &&
        Math.abs(from[2] - b) < NEAR,
    );
    known.set(key, role);
  }
  return role;
}

interface Dressed {
  geometry: THREE.BufferGeometry;
  /** The corners that change, and for each its paint and the quarter it lies in: 4 for each paint. */
  corners: Uint32Array;
  wears: Uint8Array;
  middle: { x: number; z: number };
  shift: number;
}

/**
 * Longwhile is painted for the spring, all of it, in paints that stand for others in the other
 * three seasons (`seasonPaint.json`). What is joined there wears the season of the quarter it lies
 * in, and as the lever sends them on only these colours are written anew: no model is fetched and
 * nothing more is drawn than before.
 */
class SeasonPaint {
  private readonly dressed = new Set<Dressed>();
  private readonly plants = new Map<THREE.InstancedMesh, number>();
  private readonly color = new THREE.Color();

  /** How many shapes and tufts still wear what they wore before the last turn. */
  get waiting(): number {
    const shift = seasonShift();
    return [...this.dressed].filter((one) => one.shift !== shift).length;
  }

  *dress(group: THREE.Object3D): Generator<void> {
    const shapes: THREE.BufferGeometry[] = [];
    group.traverse((part) => {
      if (part instanceof THREE.Mesh && !(part instanceof THREE.InstancedMesh)) {
        shapes.push(part.geometry as THREE.BufferGeometry);
      }
    });
    for (const geometry of shapes) {
      const one = yield* this.read(geometry);
      if (!one) continue;
      this.dressed.add(one);
      geometry.addEventListener('dispose', () => this.dressed.delete(one));
      this.paint(one);
      yield;
    }
  }

  /** A shape that is one thing, such as an arm or a leaf that moves, wears the season of a spot. */
  private *read(geometry: THREE.BufferGeometry): Generator<void, Dressed | undefined> {
    const colour = geometry.getAttribute('color');
    const position = geometry.getAttribute('position');
    const { index } = geometry;
    if (!colour || !index || !(colour.array instanceof Float32Array)) return undefined;
    const base = geometry.getAttribute('base');
    const { count } = position;
    // Which quarter each corner is painted for. One that two triangles share across a line is doubled.
    const quarter = new Int8Array(count).fill(-1);
    const roles = new Int8Array(count);
    let any = false;
    for (let i = 0; i < count; i++) {
      roles[i] = roleOf(colour.getX(i), colour.getY(i), colour.getZ(i));
      any ||= (roles[i] ?? -1) >= 0;
      if (i % CORNERS_A_STEP === CORNERS_A_STEP - 1) yield;
    }
    if (!any) return undefined;
    const twins: { from: number; quarter: number }[] = [];
    const twinOf = new Map<string, number>();
    const from = base ?? position;
    for (let t = 0; t < index.count; t += 3) {
      const [a, b, c] = [index.getX(t), index.getX(t + 1), index.getX(t + 2)];
      if ((roles[a] ?? -1) < 0 && (roles[b] ?? -1) < 0 && (roles[c] ?? -1) < 0) continue;
      const x = (from.getX(a) + from.getX(b) + from.getX(c)) / 3;
      const z = (from.getZ(a) + from.getZ(b) + from.getZ(c)) / 3;
      const lies = cornerOf(x, z);
      for (const [k, corner] of [a, b, c].entries()) {
        if (quarter[corner] === -1) quarter[corner] = lies;
        if (quarter[corner] === lies) continue;
        const key = `${corner} ${lies}`;
        let twin = twinOf.get(key);
        if (twin === undefined) {
          twin = count + twins.length;
          twins.push({ from: corner, quarter: lies });
          twinOf.set(key, twin);
        }
        index.setX(t + k, twin);
      }
      if (t % (CORNERS_A_STEP * 3) === 0) yield;
    }
    if (twins.length > 0) this.double(geometry, twins);
    const changes: number[] = [];
    const wears: number[] = [];
    const add = (corner: number, role: number, lies: number) => {
      if (role < 0 || lies < 0) return;
      changes.push(corner);
      wears.push(role * 4 + lies);
    };
    for (let i = 0; i < count; i++) add(i, roles[i] ?? -1, quarter[i] ?? -1);
    twins.forEach((twin, i) => {
      add(count + i, roles[twin.from] ?? -1, twin.quarter);
    });
    geometry.computeBoundingSphere();
    const { x, z } = geometry.boundingSphere?.center ?? MIDDLE;
    return {
      geometry,
      corners: Uint32Array.from(changes),
      wears: Uint8Array.from(wears),
      middle: { x, z },
      shift: 0,
    };
  }

  private double(geometry: THREE.BufferGeometry, twins: readonly { from: number }[]): void {
    for (const name of Object.keys(geometry.attributes)) {
      const old = geometry.getAttribute(name);
      const { itemSize, count } = old;
      const array = new Float32Array((count + twins.length) * itemSize);
      array.set(old.array as Float32Array);
      twins.forEach(({ from }, i) => {
        for (let k = 0; k < itemSize; k++) {
          array[(count + i) * itemSize + k] = old.getComponent(from, k);
        }
      });
      geometry.setAttribute(name, new THREE.BufferAttribute(array, itemSize));
    }
  }

  private paint(one: Dressed): void {
    one.shift = seasonShift();
    const seasons = [0, 1, 2, 3].map(atCorner);
    const table = ROLES.flatMap(({ to }) => seasons.map((season) => to[season] as number[]));
    const colour = one.geometry.getAttribute('color') as THREE.BufferAttribute;
    const array = colour.array as Float32Array;
    one.corners.forEach((corner, i) => {
      const [r = 0, g = 0, b = 0] = table[one.wears[i] ?? 0] ?? [];
      array[corner * 3] = r;
      array[corner * 3 + 1] = g;
      array[corner * 3 + 2] = b;
    });
    colour.needsUpdate = true;
  }

  dressPlants(plants: readonly THREE.InstancedMesh[]): void {
    for (const plant of plants) {
      if (!this.plants.has(plant)) {
        this.plants.set(plant, 0);
        plant.addEventListener('dispose', () => this.plants.delete(plant));
      }
      if (this.plants.get(plant) !== seasonShift()) this.dye(plant);
    }
  }

  private dye(plant: THREE.InstancedMesh): void {
    this.plants.set(plant, seasonShift());
    const spots = plant.instanceMatrix.array;
    for (let i = 0; i < plant.instanceMatrix.count; i++) {
      const colours = tuftsNow(spots[i * 16 + 12] ?? 0, spots[i * 16 + 14] ?? 0);
      plant.setColorAt(i, this.color.set(colours[(i * 7) % colours.length] ?? 0xffffff));
    }
    if (plant.instanceColor) plant.instanceColor.needsUpdate = true;
  }

  /** After a turn: what lies nearest to the player is painted first, a little in each frame. */
  update(player: { x: number; z: number }): void {
    const shift = seasonShift();
    const stale = [...this.dressed].filter((one) => one.shift !== shift);
    const since = performance.now();
    if (stale.length > 0) {
      const away = ({ middle }: Dressed) => Math.hypot(middle.x - player.x, middle.z - player.z);
      stale.sort((a, b) => away(a) - away(b));
      for (const one of stale) {
        this.paint(one);
        if (performance.now() - since > MOST_MS) return;
      }
    }
    for (const [plant, was] of this.plants) {
      if (was === shift) continue;
      this.dye(plant);
      if (performance.now() - since > MOST_MS) return;
    }
  }
}

export const seasonPaint = new SeasonPaint();
