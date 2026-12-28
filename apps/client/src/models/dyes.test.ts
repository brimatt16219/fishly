import { readFileSync } from 'node:fs';
import { DYES } from '@fishly/content';
import { KIT } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { DYE_COLOURS, dyed } from './dyes';
import type { Catalog } from './ModelLibrary';
import colours from './palette.json';

const catalog = JSON.parse(
  readFileSync(new URL('../../public/models/catalog.json', import.meta.url), 'utf8'),
) as Catalog;

/** A shape of a few corners, each in a colour of the palette. */
function shapeOf(...paints: (keyof typeof colours)[]): THREE.BufferGeometry {
  const values = paints.flatMap((paint) => {
    const { r, g, b } = new THREE.Color(colours[paint]);
    // As a model file has them: whole numbers up to 65535, and a fourth for how solid it is.
    return [r, g, b, 1].map((value) => Math.round(value * 65535));
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('color', new THREE.BufferAttribute(new Uint16Array(values), 4, true));
  return geometry;
}

describe('the dyes', () => {
  it('are those of the game data, and use only palette colours', () => {
    expect(Object.keys(DYE_COLOURS).sort()).toEqual([...DYES].sort());
    for (const swap of Object.values(DYE_COLOURS)) {
      for (const paint of Object.entries(swap).flat()) expect(colours).toHaveProperty(paint);
    }
  });

  it('exchange the colours they name and leave all others', () => {
    const shape = shapeOf('dyeMain', 'wreckDeck', 'dyeTrim');
    const own = Array.from(shape.getAttribute('color').array);
    const after = dyed(shape, 'brine');
    const teal = new THREE.Color(colours[DYE_COLOURS.brine.dyeMain ?? 'eye']);
    const wood = new THREE.Color(colours.wreckDeck);
    expect(after.getX(0)).toBeCloseTo(teal.r, 3);
    expect(after.getY(0)).toBeCloseTo(teal.g, 3);
    expect(after.getZ(1)).toBeCloseTo(wood.b, 3);
    expect(after.getX(2)).not.toBeCloseTo(shape.getAttribute('color').getX(2), 3);
    expect(Array.from(shape.getAttribute('color').array)).toEqual(own);
    // Worked out once for each shape.
    expect(dyed(shape, 'brine')).toBe(after);
  });

  it('name no two colours that a file could not tell apart', () => {
    for (const swap of Object.values(DYE_COLOURS)) {
      const from = Object.keys(swap).map((paint) => new THREE.Color(colours[paint as 'eye']));
      from.forEach((a, i) => {
        for (const b of from.slice(i + 1)) {
          expect(Math.max(...[a.r - b.r, a.g - b.g, a.b - b.b].map(Math.abs))).toBeGreaterThan(
            0.006,
          );
        }
      });
    }
  });
});

describe('the kits', () => {
  const of = (group: string) => catalog.models.filter((model) => model.group === group);

  it('have what the plan asks for', () => {
    const plants = ['steam', 'dawn', 'glim', 'shore'].flatMap((climate) => of(`kit-${climate}`));
    expect(plants.length).toBeGreaterThanOrEqual(30);
    for (const plant of plants) expect(plant.variants, plant.name).toHaveLength(3);
    expect(of('kit-ruins')).toHaveLength(25);
    const clutter = of('kit-clutter');
    expect(clutter.filter(({ name }) => name.startsWith('stall-'))).toHaveLength(8);
    expect(clutter.filter(({ name }) => name.startsWith('bit-')).length).toBeGreaterThanOrEqual(60);
  });

  it('have names of their own, which the walk map goes by', () => {
    for (const { name, group } of catalog.models) {
      // One walks on a landing, so its box is not in the way: only its bell is, by `LANDING_BLOCKING`.
      const isKit = group.startsWith('kit-') && group !== 'kit-landings';
      expect(KIT.test(name), name).toBe(isKit);
    }
  });

  it('have plants that grow from size to size', () => {
    for (const climate of ['steam', 'dawn', 'glim', 'shore']) {
      for (const { name, variants } of of(`kit-${climate}`)) {
        const sizes = variants.map(({ min, max }) => max.map((high, i) => high - (min[i] ?? 0)));
        const grows = (from: number[] = [], to: number[] = []) =>
          Math.max(...to.map((side, i) => side / (from[i] ?? 1)));
        expect(grows(sizes[0], sizes[1]), name).toBeGreaterThan(1.25);
        expect(grows(sizes[1], sizes[2]), name).toBeGreaterThan(1.25);
      }
    }
  });
});
