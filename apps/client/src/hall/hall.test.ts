import { AQUARIUM, BEHAVIOURS, FISH } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { createRandom } from '../util/random';
import { decorModel } from './decorModel';
import {
  SIDES,
  shutDoorways,
  tankScenery,
  tankSpots,
  tankZoom,
  wallPieces,
  wallShows,
} from './layout';
import { gaitOf, Swimmer } from './swim';

const [first] = AQUARIUM.rooms;
if (!first) throw new Error('The hall has no rooms');

describe('the walls of a hall', () => {
  it('leaves out those between the camera and the room', () => {
    const shown = (degrees: number) =>
      SIDES.filter((side) => wallShows(side, (degrees * Math.PI) / 180));
    expect(shown(45)).toEqual(['back', 'left']);
    expect(shown(225)).toEqual(['front', 'right']);
    // Square on, the two at the ends are seen edge on.
    expect(shown(0)).toEqual(['back', 'left', 'right']);
  });

  it('hangs shut doors across each doorway to a room not open yet', () => {
    const doors = (open: string[]) =>
      SIDES.map(
        (side) =>
          wallPieces(AQUARIUM, first, side, new Set(open)).filter(
            ({ model }) => model === 'hall-doors',
          ).length,
      );
    // Back to the gallery, front to the island, left to the harbour, right to the reef.
    expect(doors(['lamplit'])).toEqual([1, 1, 1, 1]);
    expect(doors(['lamplit', 'harbour'])).toEqual([1, 1, 0, 1]);
    expect(shutDoorways(AQUARIUM, first, ['first-light']).map(({ room }) => room.id)).toEqual([
      'harbour',
      'gallery',
      'reef',
    ]);
  });
});

describe('what stands in a tank', () => {
  it.each(AQUARIUM.tanks.map((tank) => [tank.id, tank] as const))(
    'has a spot in the water of %s for every place',
    (_id, tank) => {
      const spots = tankSpots(tank);
      expect(spots.plant).toHaveLength(tank.places.plant);
      expect(spots.ornament).toHaveLength(tank.places.ornament);
      for (const { x, z } of [...spots.plant, ...spots.ornament, ...tankScenery(tank)]) {
        expect(Math.abs(x)).toBeLessThan(tank.size[0] / 2);
        expect(Math.abs(z)).toBeLessThan(tank.size[1] / 2);
      }
    },
  );
});

describe('the view into a tank', () => {
  it('comes as near as the whole tank can be seen', () => {
    const zooms = (span: { width: number; height: number }) =>
      AQUARIUM.tanks.map((tank) => tankZoom(tank, span));
    const computer = zooms({ width: 30, height: 18.75 });
    const phone = zooms({ width: 12.2, height: 26 });
    expect(computer[0]).toBe(3);
    expect(phone[0]).toBe(2);
    expect(Math.min(...computer, ...phone)).toBe(1);
  });
});

describe('the animals in a tank', () => {
  const water = { halfX: 2.2, halfZ: 1, low: 0.6, high: 2.4 };

  it.each(BEHAVIOURS)('keep all of themselves in the water: %s', (moves) => {
    const body = { length: 1.4, width: 0.3, height: 0.5 };
    const fish = new Swimmer('swims', moves, body, water, createRandom(5));
    let farthest = 0;
    for (let i = 0; i < 60 * 60; i++) {
      fish.update(1 / 60);
      const along = Math.abs(Math.sin(fish.heading));
      const across = Math.abs(Math.cos(fish.heading));
      expect(Math.abs(fish.x) + (1.4 * along + 0.3 * across) / 2).toBeLessThanOrEqual(2.2001);
      expect(Math.abs(fish.z) + (1.4 * across + 0.3 * along) / 2).toBeLessThanOrEqual(1.0001);
      expect(fish.y).toBeGreaterThanOrEqual(0.85 - 1e-6);
      expect(fish.y).toBeLessThanOrEqual(2.15 + 1e-6);
      farthest = Math.max(farthest, Math.abs(fish.x));
    }
    // It does get about.
    expect(farthest).toBeGreaterThan(0.25);
  });

  it('move as their kind does', () => {
    const gait = (id: string) => {
      const species = FISH.find((fish) => fish.id === id);
      return species && gaitOf(species.look);
    };
    expect(gait('bollard-crab')).toBe('walks');
    expect(gait('loosestone-octopus')).toBe('walks');
    expect(gait('lampshade-jelly')).toBe('drifts');
    expect(gait('noonshadow-ray')).toBe('glides');
    expect(gait('vesper-nautilus')).toBe('hovers');
    expect(gait('pier-darter')).toBe('swims');
  });
});

describe('the model of a decoration', () => {
  it('is one for each statue and a version for each finish of its trophy', () => {
    expect(decorModel('trophy-rating-gold')).toEqual({ model: 'decor-trophy-rating', variant: 0 });
    expect(decorModel('trophy-heaviest-painted')).toEqual({
      model: 'decor-trophy-heaviest',
      variant: 3,
    });
    expect(decorModel('bell-tower')).toEqual({ model: 'decor-bell-tower', variant: 0 });
  });
});
