import { readFileSync } from 'node:fs';
import { SEA } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import type { Catalog } from '../models/ModelLibrary';
import { PLACES } from '../scene/places';
import {
  GRASS,
  INK,
  type Known,
  LAVA,
  MIST,
  SAND,
  UNKNOWN,
  SEA as WATER,
  WAVE,
} from '../ui/seaChart';
import { colour, groundColour, MAP_COLORS } from './colours';
import { GroundSheet, Grounds } from './ground';
import { mapSteps, stepFor } from './steps';
import { onMapOf } from './things';
import { onMap, viewOn } from './view';

const catalog: Catalog = JSON.parse(
  readFileSync(new URL('../../public/models/catalog.json', import.meta.url), 'utf8'),
);
const models = new Map(catalog.models.map((model) => [model.name, model]));
const groundsWith = (known: Known) =>
  new Grounds(
    SEA.places,
    PLACES,
    (name) => models.get(name),
    () => known,
  );
const SIZE = { width: 200, height: 200, scale: 1.5, turn: 0 };
const share = (cells: Uint8Array, ...of: number[]): number =>
  cells.filter((cell) => of.includes(cell)).length / cells.length;

describe('the ground of the maps', () => {
  it.each(SEA.places.map((place) => [place.id, place] as const))('draws %s', (_, place) => {
    const grounds = groundsWith('landed');
    const box = grounds.boxOf(place);
    // What it is centred on is the place itself.
    expect(Math.hypot(box.x - place.x, box.z - place.z)).toBeLessThan(place.radius);
    const steps = mapSteps(SEA, SIZE.width, SIZE.height);
    const { scale, isNear } = steps[stepFor(steps, box, SIZE)] ?? { scale: 1, isNear: false };
    expect(isNear).toBe(true);
    const { cells } = grounds.draw(viewOn(box, { ...SIZE, scale }));
    expect(share(cells, WATER, WAVE)).toBeLessThan(0.97);
    expect(new Set(cells).size).toBeGreaterThan(4);
  });

  it('shows of a place not landed on only its outline, and of one unheard of only mist', () => {
    const [place] = SEA.places;
    if (!place) throw new Error('no place');
    const inks = (known: Known) => new Set(groundsWith(known).draw(viewOn(place, SIZE)).cells);
    const seen = inks('seen');
    expect(seen.has(UNKNOWN)).toBe(true);
    for (const one of ['path', 'crown', 'roofRed', 'board'] as const) {
      expect(inks('landed').has(colour(one)), one).toBe(true);
      expect(seen.has(colour(one)), one).toBe(false);
    }
    const unheard = inks('unheard');
    expect([...unheard].every((cell) => [WATER, WAVE, MIST].includes(cell))).toBe(true);
    expect(unheard.has(LAVA) || unheard.has(INK)).toBe(false);
  });

  it('has a colour for every number that fits into a cell', () => {
    expect(MAP_COLORS.length).toBeLessThanOrEqual(255);
  });

  it('gives a big island the colours of its own ground, and its ways', () => {
    const roaded = new Set(
      PLACES.flatMap(({ roads, part, id }) => (roads ? [part?.of ?? id] : [])),
    );
    const own = SEA.places.filter(({ id }) => roaded.has(id));
    expect(own.map(({ id }) => id)).toContain('hollowkeel');
    for (const place of own) {
      const scale = 90 / place.radius;
      const { cells } = groundsWith('landed').draw(viewOn(place, { ...SIZE, scale }));
      expect(share(cells, colour('path')), place.id).toBeGreaterThan(0.005);
      // But for a dot or two between two levels.
      expect(share(cells, GRASS), place.id).toBeLessThan(0.0005);
      expect(share(cells, SAND), place.id).toBeLessThan(0.0005);
    }
    // Sand and grey turf, as the ground is painted (`tools/models/place_hollowkeel.py`).
    const at = (y: number) => MAP_COLORS[groundColour('isle-hollowkeel-graves', { y }) ?? -1];
    expect([at(0.42), at(0.87)]).toEqual(['#b9a585', '#5f7a68']);
  });

  it('moves the picture it has while the player walks, and draws anew at its edge and at a turn', () => {
    const grounds = groundsWith('landed');
    const sheet = new GroundSheet(grounds, 20);
    const picture = { width: 60, height: 60, cells: new Uint8Array(3600) };
    const at = (x: number, turn = 0) =>
      viewOn({ x, z: 0 }, { ...SIZE, width: 60, height: 60, turn });
    const look = (x: number, turn = 0) => {
      sheet.into(picture, at(x, turn));
      const fresh = { ...picture, cells: new Uint8Array(3600) };
      new GroundSheet(grounds, 20).into(fresh, at(x, turn));
      expect(picture.cells).toEqual(fresh.cells);
    };
    look(0);
    look(1);
    const { draws } = sheet;
    look(3);
    look(6);
    expect(sheet.draws).toBe(draws);
    look(40);
    expect(sheet.draws).toBeGreaterThan(draws);
    look(40, 8);
    expect(sheet.draws).toBeGreaterThan(draws + 1);
  });

  it('has a house where the game has one', () => {
    const shop = PLACES[0]?.things.find(({ model }) => model === 'tackle-shop');
    if (!shop) return;
    const view = viewOn(shop, { ...SIZE, scale: 3 });
    const { cells, width } = groundsWith('landed').draw(view);
    const { x, y } = onMap(view, shop);
    expect(cells[y * width + x]).toBe(colour('roofBlue'));
  });

  it('leaves out ways in, benches and what stands indoors', () => {
    const shown = (name: string, high: number, wide: number) =>
      onMapOf(
        { name, group: 'props' },
        { min: [-wide / 2, 0, -wide / 2], max: [wide / 2, high, wide / 2] },
      );
    expect(shown('cellar-door', 3, 3)).toBeUndefined();
    expect(shown('bench', 1, 2)).toBeUndefined();
    expect(shown('tree-round', 4, 3)?.kind).toBe('round');
    expect(shown('hut', 3, 4)?.kind).toBe('box');
    expect(shown('flagstone', 0.1, 1)?.kind).toBe('path');
  });
});
