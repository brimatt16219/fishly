import { readFileSync } from 'node:fs';
import { RODS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import type { Catalog } from './ModelLibrary';

/**
 * A rod is known by its outline (the rule is at the top of `tools/models/rods.py`).
 * This draws every rod from its side as a black shape, at the size the game shows
 * it, and compares what stands out from the plain stick that they all have.
 */

const PIXELS_A_METRE = 16;
/** The picture: from 0.5 m behind the hand to the tip, and 0.5 m over and under it. */
const WIDE = Math.ceil(2.4 * PIXELS_A_METRE);
const TALL = PIXELS_A_METRE;
/** Before this, in metres from the hand, every rod has a grip and a reel. */
const THINGS_FROM = 0.32;
/** A stick's own thickness, in metres from the axis. */
const STICK = 0.09;
/** What a new player has first, plain on purpose. */
const PLAIN = ['driftwood-rod', 'quayside-rod'];
/** The least that stands out from the stick of every other rod, in pixels. */
const LEAST = 18;
/** The most that two rods may share of all that stands out from either. */
const MOST_ALIKE = 0.55;

const folder = new URL('../../public/models/', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL('catalog.json', folder), 'utf8')) as Catalog;

interface Gltf {
  nodes: { name: string; mesh: number }[];
  meshes: { primitives: { attributes: { POSITION: number }; indices: number }[] }[];
  accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number }[];
  bufferViews: { byteOffset?: number; byteStride?: number }[];
}

const bytes = readFileSync(new URL(catalog.packs.rods ?? '', folder));
const jsonLength = bytes.readUInt32LE(12);
const gltf = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString('utf8')) as Gltf;
const dataStart = 20 + jsonLength + 8;

type Corner = readonly [z: number, y: number];

/** Every triangle of a rod, seen from its side, in metres. */
function sideOf(id: string): (readonly [Corner, Corner, Corner])[] {
  const node = gltf.nodes.find(({ name }) => name === `${id}__0`);
  const triangles: (readonly [Corner, Corner, Corner])[] = [];
  for (const { attributes, indices } of gltf.meshes[node?.mesh ?? -1]?.primitives ?? []) {
    const [corners, order] = [gltf.accessors[attributes.POSITION], gltf.accessors[indices]];
    if (!corners || !order) continue;
    const startOf = (at: typeof corners): number =>
      dataStart + (gltf.bufferViews[at.bufferView]?.byteOffset ?? 0) + (at.byteOffset ?? 0);
    const stride = gltf.bufferViews[corners.bufferView]?.byteStride ?? 12;
    const corner = (i: number): Corner => {
      const at =
        order.componentType === 5125
          ? bytes.readUInt32LE(startOf(order) + i * 4)
          : bytes.readUInt16LE(startOf(order) + i * 2);
      const from = startOf(corners) + at * stride;
      return [bytes.readFloatLE(from + 8), bytes.readFloatLE(from + 4)];
    };
    for (let i = 0; i < order.count; i += 3) {
      triangles.push([corner(i), corner(i + 1), corner(i + 2)]);
    }
  }
  return triangles;
}

const spotOf = (cell: number): Corner => [
  ((cell % WIDE) + 0.5) / PIXELS_A_METRE - 0.5,
  0.5 - (Math.floor(cell / WIDE) + 0.5) / PIXELS_A_METRE,
];

/** What of a rod stands out from the stick, before the hand. A pixel is black if its middle is covered. */
function thingOf(id: string): boolean[] {
  const triangles = sideOf(id);
  return Array.from({ length: WIDE * TALL }, (_, cell) => {
    const [z, y] = spotOf(cell);
    if (z < THINGS_FROM || Math.abs(y) < STICK) return false;
    const side = (p: Corner, q: Corner): number =>
      (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (z - p[0]);
    return triangles.some(([a, b, c]) => {
      const sides = [side(a, b), side(b, c), side(c, a)];
      return sides.every((one) => one >= 0) || sides.every((one) => one <= 0);
    });
  });
}

/** How much of both two shapes share, from 0 to 1, laid over each other as well as they go. */
function alike(one: boolean[], two: boolean[]): number {
  let most = 0;
  for (let shift = -3; shift <= 3; shift++) {
    let [both, either] = [0, 0];
    one.forEach((a, cell) => {
      const from = (cell % WIDE) + shift;
      const b = from >= 0 && from < WIDE && two[cell + shift] === true;
      if (a && b) both++;
      if (a || b) either++;
    });
    if (either > 0) most = Math.max(most, both / either);
  }
  return most;
}

const things = new Map(RODS.map(({ id }) => [id, thingOf(id)]));

describe('the shapes of the rods', () => {
  it.each(RODS.map(({ id }) => id).filter((id) => !PLAIN.includes(id)))(
    '%s is more than a stick',
    (id) => {
      expect(things.get(id)?.filter(Boolean).length).toBeGreaterThanOrEqual(LEAST);
    },
  );

  it('are never two alike', () => {
    const confused: string[] = [];
    const all = [...things];
    all.forEach(([id, thing], i) => {
      for (const [other, its] of all.slice(i + 1)) {
        const share = alike(thing, its);
        if (share > MOST_ALIKE) confused.push(`${id} and ${other}: ${share.toFixed(2)}`);
      }
    });
    expect(confused).toEqual([]);
  });

  it('leave the end bare, where the line leaves', () => {
    for (const { id } of RODS) {
      const wide = sideOf(id)
        .flat()
        .filter(([z, y]) => z > 1.82 && Math.abs(y) > 0.1);
      expect(wide, id).toEqual([]);
    }
  });
});
