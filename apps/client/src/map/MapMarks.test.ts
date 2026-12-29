import { SEA, type SeaPlace } from '@fishly/content';
import { describe, expect, it, vi } from 'vitest';
import { MARK_KINDS, MarkChoice, readOff } from './choice';
import { Following } from './Following';
import { heapsOf, MapMarks, type MarkSources } from './MapMarks';
import { SERVICES } from './services';

const placeOf = (id: string): SeaPlace => {
  const place = SEA.places.find((one) => one.id === id);
  if (!place) throw new Error(id);
  return place;
};
const home = { x: 0, z: 0 };
const make = (sources: Partial<MarkSources> = {}) => {
  const choice = new MarkChoice(null, () => undefined);
  const marks = new MapMarks({ sea: SEA, choice, services: SERVICES, ...sources });
  marks.setVisited(['lanternquay'], ['mistmere-fen']);
  const near = () => marks.list(home, { near: true, apart: 3 });
  return { choice, marks, near };
};

describe('what is marked on the maps', () => {
  it('shows the shops of an island only once the player has landed there', () => {
    const { marks, near } = make();
    const shops = () => near().filter(({ kind }) => kind === 'services');
    const { x, z, radius } = placeOf('lanternquay');
    expect(shops().length).toBeGreaterThan(4);
    expect(shops().every((one) => Math.hypot(one.x - x, one.z - z) <= radius)).toBe(true);
    const before = shops().length;
    marks.setVisited(['lanternquay', 'coral-steps']);
    expect(shops().length).toBeGreaterThan(before);
  });

  it('says of a place nobody has told of only that there is mist', () => {
    const { near } = make();
    const mist = near().find(({ id }) => id === 'mistmere-fen');
    expect(mist?.name).toBe('A bank of mist');
    expect(near().some(({ name }) => name === placeOf('mistmere-fen').name)).toBe(false);
  });

  it('leaves shops and people off the sea chart', () => {
    const { marks } = make({ people: () => [{ x: 1, z: 1, name: 'Ida' }] });
    const far = marks.list(home, { near: false, apart: 30 });
    expect(far.some(({ kind }) => kind === 'services' || kind === 'quests')).toBe(false);
  });

  it('switches every kind off and on again, and keeps that', () => {
    const kept = vi.fn();
    const choice = new MarkChoice(null, kept);
    const marks = new MapMarks({
      sea: SEA,
      choice,
      services: SERVICES,
      people: () => [{ x: 1, z: 1, name: 'Ida' }],
      friends: () => [{ x: 2, z: 2, name: 'Finn' }],
      visitors: () => [{ x: 9, z: 9 }],
      own: {
        all: () => [{ picture: 'star', x: 5, z: 5 }],
        open: vi.fn(),
        put: vi.fn(),
        take: vi.fn(),
      },
      rafts: { id: 'raft', name: 'Rafts', at: () => ({ x: 50, z: 50, facing: 0 }) },
    });
    marks.setVisited(['lanternquay']);
    marks.setTraps([{ x: 4, z: 4, fish: 1, holds: 3 }]);
    const kinds = () => new Set(marks.list(home, { near: true, apart: 3 }).map(({ kind }) => kind));
    for (const { id } of MARK_KINDS) {
      expect(kinds().has(id), id).toBe(true);
      choice.turn(id);
      expect(kinds().has(id), id).toBe(false);
      expect(readOff(kept.mock.lastCall?.[0])).toEqual([id]);
      choice.turn(id);
    }
    expect(readOff('nonsense')).toEqual([]);
    expect(readOff('["traps","gold"]')).toEqual(['traps']);
  });

  it('marks the own boat only while the player is away from it', () => {
    let boat = { x: 5, z: 0 };
    const { near } = make({ boat: () => boat });
    const isMarked = () => near().some(({ name }) => name === 'Your boat');
    expect(isMarked()).toBe(false);
    boat = { x: 60, z: 0 };
    expect(isMarked()).toBe(true);
  });

  it('gives every mark an id of its own', () => {
    const { marks, near } = make({ visitors: () => [home, { x: 1, z: 1 }] });
    marks.setVisited(SEA.places.map(({ id }) => id));
    const ids = near().map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('puts traps side by side into one mark', () => {
    const trap = { z: 0, fish: 1, holds: 3 };
    expect(
      heapsOf(
        [
          { ...trap, x: 0 },
          { ...trap, x: 2 },
          { ...trap, x: 30 },
        ],
        5,
      ),
    ).toEqual([
      { x: 0, z: 0, fish: 2, holds: 6 },
      { ...trap, x: 30 },
    ]);
  });
});

describe('following a mark', () => {
  const mark = { id: 'a', name: 'Bait', x: 100, z: 0, away: 100, rank: 2 };

  it('leads until the player is there, and lets go when pressed again', () => {
    const say = vi.fn();
    const following = new Following(say);
    following.turn(mark);
    expect(following.lead({ x: 0, z: 0 })).toBe('To Bait, 100 m');
    expect(following.lead({ x: 63, z: 0 })).toBe('To Bait, 37 m');
    following.see([{ ...mark, x: 70 }]);
    expect(following.now?.x).toBe(70);
    expect(following.lead({ x: 69, z: 0 })).toBeUndefined();
    expect(say).toHaveBeenCalledOnce();
    expect(following.now).toBeUndefined();
    following.turn(mark);
    following.turn(mark);
    expect(following.now).toBeUndefined();
  });

  it('is on the rim of the small map with its kind switched off as well', () => {
    const { choice, marks, near } = make({
      followed: () => SERVICES[0] && { ...SERVICES[0], id: 'x' },
    });
    choice.turn('services');
    expect(near().filter(({ leads }) => leads)).toHaveLength(1);
    expect(marks.found.landed).toBe(1);
  });
});
