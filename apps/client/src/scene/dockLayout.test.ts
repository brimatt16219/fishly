import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DISTRICTS, DREAMS, INSIDE_ROOMS, OFF_CHART, SEA } from '@fishly/content';
import { ALL_PLACEMENTS, ISLETS, LAMPS, placements, WALKWAYS } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import type { Catalog } from '../models/ModelLibrary';
import { SEEN_FAR } from '../view/seen';
import { PLACES } from './places';
import {
  LOAD_WITHIN,
  PART_LOAD_WITHIN,
  PART_UNLOAD_BEYOND,
  partsWanted,
  placesWanted,
  UNLOAD_BEYOND,
} from './SeaScene';

const catalog = JSON.parse(
  readFileSync(fileURLToPath(new URL('../../public/models/catalog.json', import.meta.url)), 'utf8'),
) as Catalog;
const models = new Map(catalog.models.map((model) => [model.name, model]));

describe('the dock scene layout', () => {
  it('only uses models and versions that are in the catalogue', () => {
    const islets = ISLETS.flatMap((islet) => [
      ...islet.ground,
      ...islet.walkways,
      ...islet.lamps,
      ...islet.things,
      ...islet.afloat,
    ]);
    for (const spot of [...ALL_PLACEMENTS, ...islets]) {
      const model = models.get(spot.model);
      expect(model, spot.model).toBeDefined();
      expect(spot.variant ?? 0, spot.model).toBeLessThan(model?.variants.length ?? 0);
    }
  });

  it('lists only things with a lamp among the lamps', () => {
    for (const spot of [...LAMPS, ...ISLETS.flatMap((islet) => islet.lamps)]) {
      const version = models.get(spot.model)?.variants[spot.variant ?? 0];
      expect(version?.lights.length, spot.model).toBeGreaterThan(0);
    }
  });

  it('joins each dock up without gaps', () => {
    const pieces = WALKWAYS.filter(
      (spot) => spot.model === 'dock-straight' || spot.model === 'dock-end',
    );
    // All three run out to sea along z: the pier and, further east, the two docks of the harbour.
    const docks = [...new Set(pieces.map((spot) => spot.x))].map((x) =>
      pieces.filter((spot) => spot.x === x),
    );
    expect(docks).toHaveLength(3);
    for (const dock of docks) {
      const spans = dock
        .map((spot) => {
          const version = models.get(spot.model)?.variants[0];
          return [spot.z + (version?.min[2] ?? 0), spot.z + (version?.max[2] ?? 0)] as const;
        })
        .sort((a, b) => a[0] - b[0]);
      expect(spans.length).toBeGreaterThan(1);
      spans.slice(1).forEach(([start], index) => {
        const end = spans[index]?.[1] ?? Number.NaN;
        // Neighbours meet, to within the width of a gap between planks.
        expect(Math.abs(start - end)).toBeLessThan(0.1);
      });
    }
  });
});

describe('the places in the sea', () => {
  const none = () => false;

  it('each have something to draw, and use only models that are loaded by then', () => {
    // And those that no chart shows, and every room of an inside.
    const rooms = INSIDE_ROOMS.map(({ sea }) => sea);
    const all = [...SEA.places, ...OFF_CHART, ...rooms].map(({ id }) => id);
    // A large place comes in parts, each called after it.
    const built = new Set(PLACES.map((place) => place.id.split('/')[0]));
    expect([...built].sort()).toEqual(all.sort());
    // What stands in a room while the bell rings, or in one dream of several.
    const sometimes = (id: string) => {
      const past = INSIDE_ROOMS.find(({ room }) => room.id === id)?.room.past;
      const dreamt = id === DREAMS.room ? DREAMS.words.flatMap(({ things }) => things) : [];
      return placements([...(past?.thenOnly ?? []), ...(past?.nowOnly ?? []), ...dreamt]);
    };
    for (const place of PLACES) {
      const spots = [
        ...place.shore,
        ...place.cliffs,
        ...place.lawn,
        ...place.walkways,
        ...place.things,
        ...place.afloat,
        ...(place.sides ?? []).flatMap(({ things }) => things),
        ...sometimes(place.id),
      ];
      // One buoy may be a part by itself.
      expect(spots.length, place.id).toBeGreaterThan(place.part ? 0 : 5);
      // A room whose file does not exist would stay dark for good.
      for (const pack of [place.pack, place.alsoPack]) {
        if (pack) expect(Object.keys(catalog.packs), place.id).toContain(pack);
      }
      for (const spot of spots) {
        const group = models.get(spot.model)?.group ?? '';
        // What stands indoors may be of the island the room is under, too.
        const here = [place.pack, place.alsoPack];
        // A part of a large place fetches whatever its models are in (`SeaScene.packsOf`).
        if (place.part) expect(group, spot.model).not.toBe('');
        else if (/^(islet|inside)-/.test(group)) {
          const isOfPart = DISTRICTS.some(({ of }) => group.startsWith(`islet-${of}-`));
          if (!isOfPart) expect(here, spot.model).toContain(group);
        }
      }
    }
  });

  it('are built as a player nears them, nearest first, and kept until well behind', () => {
    const home = SEA.places[0];
    const stack = SEA.places.find(({ id }) => id === 'pedlars-stack');
    if (!home || !stack) throw new Error('Two places are needed');
    expect(placesWanted(SEA.places, none, 2, 12)[0]).toBe(home.id);
    expect(placesWanted(SEA.places, none, stack.x, stack.z)[0]).toBe(stack.id);
    // Straight out to sea from home: built just inside one distance, kept until the other.
    const at = (edge: number) => -(home.radius + edge);
    const kept = (id: string) => id === home.id;
    expect(placesWanted([home], none, 0, at(LOAD_WITHIN - 1))).toEqual([home.id]);
    expect(placesWanted([home], none, 0, at(LOAD_WITHIN + 1))).toEqual([]);
    expect(placesWanted([home], kept, 0, at(UNLOAD_BEYOND - 1))).toEqual([home.id]);
    expect(placesWanted([home], kept, 0, at(UNLOAD_BEYOND + 1))).toEqual([]);
  });

  it('are few at once, wherever a player is', () => {
    for (let x = -SEA.reach; x <= SEA.reach; x += 20) {
      for (let z = -SEA.reach; z <= SEA.reach; z += 20) {
        // At most three to build, and two more still standing after a turn about.
        expect(placesWanted(SEA.places, none, x, z).length).toBeLessThanOrEqual(3);
        expect(placesWanted(SEA.places, () => true, x, z).length).toBeLessThanOrEqual(5);
        // Whatever could be in the picture, the wide one at the helm too, is always among them,
        // with what a boat makes in the seconds that building takes.
        const seen = SEA.places.filter(
          (place) => Math.hypot(place.x - x, place.z - z) - place.radius < SEEN_FAR + 30,
        );
        const wanted = placesWanted(SEA.places, none, x, z);
        expect(seen.every(({ id }) => wanted.includes(id))).toBe(true);
      }
    }
  });

  it('that come in parts have those standing that a player could see, and few others', () => {
    // As the proving ground is cut: five by two, 80 by 100 m each.
    const parts = [0, 1, 2, 3, 4].flatMap((i) =>
      [0, 1].map((j) => ({
        id: `${i}${j}`,
        box: [i * 80, j * 100, i * 80 + 80, j * 100 + 100] as const,
      })),
    );
    expect(partsWanted(parts, none, 40, 50)[0]).toBe('00');
    expect(partsWanted(parts, none, -PART_LOAD_WITHIN - 1, 50)).toEqual([]);
    expect(partsWanted(parts, none, -PART_LOAD_WITHIN + 1, 50)).toEqual(['00']);
    expect(partsWanted(parts, () => true, -PART_UNLOAD_BEYOND + 1, 50)).toContain('00');
    // The fastest boat has three seconds between a part's first shape and the first sight of it.
    expect((PART_LOAD_WITHIN - SEEN_FAR) / 11).toBeGreaterThan(2.9);
    let standing = new Set<string>();
    let changes = 0;
    for (let x = -150; x <= 550; x += 1) {
      const next = new Set(partsWanted(parts, (id) => standing.has(id), x, 60));
      changes += [...next].filter((id) => !standing.has(id)).length;
      standing = next;
      expect(standing.size).toBeLessThanOrEqual(8);
    }
    // Each was built once on the way past.
    expect(changes).toBe(parts.length);
  });
});
