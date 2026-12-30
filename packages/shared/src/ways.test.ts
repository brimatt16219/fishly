import { BROAD_STAIRS, DISTRICTS, placeNamed, SEA, TOWNSFOLK } from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { WalkMap } from './walk.ts';
import { endsOf, freeBefore, stairEnds, Ways } from './ways.ts';

/**
 * Room to walk (the owner, 2026-12-30): on a finished island the widest way from its landing to
 * each district is nowhere under 2 m. `pnpm island <id>` measures finer, and says where it is.
 * A new big island goes into this list when it is done.
 */
const FINISHED = [
  'hollowkeel',
  'simmerdown',
  'crookgable',
  'owlight',
  'rosewater',
  'burnishaw',
  'highlorn',
];
const walk = new WalkMap(SEA_MAP);
const island = (id: string) => {
  const place = placeNamed(SEA, id);
  if (!place) throw new Error(`No ${id}`);
  const isOn = (one: { x: number; z: number }) =>
    Math.hypot(one.x - place.x, one.z - place.z) < place.radius;
  const dock = CONTENT.boatDocks.find(isOn);
  if (!dock) throw new Error(`No landing on ${id}`);
  return { place, isOn, ways: new Ways(walk, place, dock, 0.5) };
};

describe('the ways of the finished islands', () => {
  it.each(FINISHED)('are 2 m wide or more all over %s', (id) => {
    const { ways } = island(id);
    const narrow = DISTRICTS.filter(({ of }) => of === id).flatMap((one) => {
      // The middle of a district may be a water: then it is its shore that counts.
      const way = ways.to(one, 12) ?? ways.to(one, 24);
      return way && way.wide >= 2 ? [] : [`${one.name}: ${way?.wide.toFixed(1) ?? 'no way'}`];
    });
    expect(narrow).toEqual([]);
  });

  it('lead to everybody in Rosewater, with free ground at both ends of its bridges and stairs', () => {
    const { place, isOn, ways } = island('rosewater');
    const people = TOWNSFOLK.people.filter(isOn);
    expect(people.length).toBeGreaterThan(10);
    for (const one of people) expect(ways.to(one)?.wide ?? 0, one.name).toBeGreaterThanOrEqual(2);
    const ends = [...endsOf(SEA_MAP, place), ...BROAD_STAIRS.flatMap(stairEnds)];
    expect(ends.length).toBeGreaterThan(30);
    for (const end of ends) {
      const where = `${end.name} at ${end.x - place.x}, ${end.z - place.z}`;
      expect(freeBefore(walk, end), where).toBeGreaterThan(2.3);
    }
  });

  it('has free level ground at both ends of every stair and bridge of Highlorn', () => {
    const { place } = island('highlorn');
    const ends = endsOf(SEA_MAP, place);
    expect(ends.length).toBeGreaterThan(8);
    for (const end of ends) {
      const where = `${end.name} at ${end.x - place.x}, ${end.z - place.z}`;
      expect(freeBefore(walk, end), where).toBeGreaterThan(2.3);
    }
  });
});
