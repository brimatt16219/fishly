import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ALL_PLACEMENTS, LAMPS, WALKWAYS } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import type { Catalog } from '../models/ModelLibrary';

const catalog = JSON.parse(
  readFileSync(fileURLToPath(new URL('../../public/models/catalog.json', import.meta.url)), 'utf8'),
) as Catalog;
const models = new Map(catalog.models.map((model) => [model.name, model]));

describe('the dock scene layout', () => {
  it('only uses models and versions that are in the catalogue', () => {
    for (const spot of ALL_PLACEMENTS) {
      const model = models.get(spot.model);
      expect(model, spot.model).toBeDefined();
      expect(spot.variant ?? 0, spot.model).toBeLessThan(model?.variants.length ?? 0);
    }
  });

  it('lists only things with a lamp among the lamps', () => {
    for (const spot of LAMPS) {
      const version = models.get(spot.model)?.variants[spot.variant ?? 0];
      expect(version?.lights.length, spot.model).toBeGreaterThan(0);
    }
  });

  it('joins each dock up without gaps', () => {
    const pieces = WALKWAYS.filter(
      (spot) => spot.model === 'dock-straight' || spot.model === 'dock-end',
    );
    // The old dock runs along z; the boat dock runs along x, its pieces turned a quarter.
    const docks = [
      pieces.filter((spot) => !spot.turn),
      pieces.filter((spot) => Math.abs((spot.turn ?? 0) - Math.PI / 2) < 0.01),
    ];
    for (const dock of docks) {
      const spans = dock
        .map((spot) => {
          const version = models.get(spot.model)?.variants[0];
          const along = spot.turn ? spot.x : spot.z;
          return [along + (version?.min[2] ?? 0), along + (version?.max[2] ?? 0)] as const;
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
