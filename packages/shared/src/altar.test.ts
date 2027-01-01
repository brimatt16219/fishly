import { ALTAR, ENCHANT_POOLS, ENCHANTS, SEA_MAP, TOWNSFOLK } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  altarSlot,
  asleepFor,
  drawEnchant,
  drawnAfter,
  grottoWalkMap,
  isAwake,
  lostFor,
  readAltarRequest,
  stillIn,
  wornAfter,
} from './altar.ts';
import { GROTTO_AT, HALL_AT, insideOf, isIndoors } from './hall.ts';
import { WalkMap } from './walk.ts';

describe('what the altar gives', () => {
  it('gives every enchant of a pool once before any comes again', () => {
    for (const pool of ENCHANT_POOLS) {
      const size = ENCHANTS.filter((one) => one.pool === pool).length;
      let drawn: ReadonlySet<string> = new Set<string>();
      let worn: string | undefined;
      const came: string[] = [];
      for (let i = 0; i < size * 3; i++) {
        const next = drawEnchant(stillIn(ENCHANTS, pool, drawn, worn), 7_000 + i);
        const after = drawnAfter(ENCHANTS, next, drawn, worn);
        expect(after.fresh).toBe(i > 0 && i % size === 0);
        expect(next.id).not.toBe(worn);
        drawn = after.drawn;
        worn = next.id;
        came.push(next.id);
      }
      for (let round = 0; round < 3; round++) {
        expect(new Set(came.slice(round * size, (round + 1) * size)).size).toBe(size);
      }
    }
  });

  it('counts for the player, whichever rod it goes on, and leaves the other pools alone', () => {
    const { drawn } = drawnAfter(
      ENCHANTS,
      drawEnchant(stillIn(ENCHANTS, 'plain', new Set()), 1),
      new Set(),
    );
    expect(stillIn(ENCHANTS, 'plain', drawn)).toHaveLength(28);
    expect(stillIn(ENCHANTS, 'strong', drawn)).toHaveLength(8);
  });

  it('starts a new round rather than give a rod what it wears', () => {
    const plain = ENCHANTS.filter(({ pool }) => pool === 'plain').map(({ id }) => id);
    const [last, ...others] = plain;
    const drawn = new Set([...others, 'full-sail']);
    expect(stillIn(ENCHANTS, 'plain', drawn).map(({ id }) => id)).toEqual([last]);
    const again = stillIn(ENCHANTS, 'plain', drawn, last);
    expect(again.map(({ id }) => id)).toEqual(others);
    const next = drawEnchant(again, 1);
    const after = drawnAfter(ENCHANTS, next, drawn, last);
    expect(after.fresh).toBe(true);
    expect([...after.drawn].sort()).toEqual([next.id, 'full-sail'].sort());
  });

  it('gives each enchant the same chance', () => {
    const left = stillIn(ENCHANTS, 'strong', new Set());
    const counts = new Map<string, number>();
    for (let seed = 0; seed < 16_000; seed++) {
      const { id } = drawEnchant(left, seed * 7919);
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    for (const { id } of left)
      expect(Math.abs((counts.get(id) ?? 0) / 2_000 - 1)).toBeLessThan(0.1);
  });

  it('puts only the Star Relic in the second slot', () => {
    expect(Object.fromEntries(ENCHANT_POOLS.map((pool) => [pool, altarSlot(pool)]))).toEqual({
      plain: 'first',
      strong: 'first',
      bargain: 'first',
      second: 'second',
      unwritten: 'first',
    });
  });

  it('fills both slots with an unwritten one, and names all that goes for it', () => {
    const [unwritten] = ENCHANTS.filter(({ pool }) => pool === 'unwritten');
    const [star] = ENCHANTS.filter(({ pool }) => pool === 'second');
    const [plain] = ENCHANTS.filter(({ pool }) => pool === 'plain');
    if (!unwritten || !star || !plain) throw new Error('no such enchants');
    const both = { first: plain.id, second: star.id };
    expect(lostFor(ENCHANTS, 'unwritten', both)).toEqual({ instead: plain.id, also: star.id });
    expect(wornAfter(both, 'first', unwritten.id, star.id)).toEqual({ first: unwritten.id });
    // A Star Relic after it takes it away again; a plain one only takes its place.
    const one = { first: unwritten.id };
    expect(lostFor(ENCHANTS, 'second', one)).toEqual({ instead: null, also: unwritten.id });
    expect(wornAfter(one, 'second', star.id, unwritten.id)).toEqual({ second: star.id });
    expect(lostFor(ENCHANTS, 'plain', one)).toEqual({ instead: unwritten.id, also: null });
    // The others stay as they were: each in its slot, and nothing else goes.
    expect(lostFor(ENCHANTS, 'second', both)).toEqual({ instead: star.id, also: null });
    expect(wornAfter(both, 'second', 'x', null)).toEqual({ first: plain.id, second: 'x' });
  });
});

describe('the hours of the altar', () => {
  it('wakes at dusk and sleeps at dawn', () => {
    for (const hour of [18, 21, 0, 4.99]) expect(isAwake(hour, ALTAR)).toBe(true);
    for (const hour of [5, 12, 17.99]) expect(isAwake(hour, ALTAR)).toBe(false);
    expect(asleepFor(23, ALTAR)).toBe(0);
    expect(asleepFor(16.5, ALTAR)).toBeCloseTo(1.5);
  });
});

describe('the grotto', () => {
  const walk = grottoWalkMap(ALTAR);
  const { entrance, stone, keeper, floor } = ALTAR.grotto;
  const start = { x: GROTTO_AT.x + entrance.x, z: GROTTO_AT.z + entrance.z };

  /** Everywhere a player gets to on foot from the entrance, in steps of a quarter metre. */
  function reached(): { x: number; z: number }[] {
    const step = 0.25;
    const seen = new Set<string>();
    const out: { x: number; z: number }[] = [];
    const todo = [start];
    for (let at = todo.pop(); at; at = todo.pop()) {
      const key = `${Math.round((at.x - start.x) / step)},${Math.round((at.z - start.z) / step)}`;
      if (seen.has(key) || !walk.fits(at.x, at.z)) continue;
      seen.add(key);
      out.push(at);
      for (const [dx, dz] of [
        [step, 0],
        [-step, 0],
        [0, step],
        [0, -step],
      ] as const) {
        todo.push({ x: at.x + dx, z: at.z + dz });
      }
    }
    return out;
  }

  it('lets a player reach the stone and the keeper, and holds them in', () => {
    const spots = reached();
    const near = (to: { x: number; z: number; reach: number }) =>
      spots.some(
        ({ x, z }) => Math.hypot(x - GROTTO_AT.x - to.x, z - GROTTO_AT.z - to.z) <= to.reach - 0.3,
      );
    expect(near(stone)).toBe(true);
    expect(near(keeper)).toBe(true);
    const [minX, minZ, maxX, maxZ] = floor;
    for (const { x, z } of spots) {
      expect(x - GROTTO_AT.x).toBeGreaterThan(minX);
      expect(x - GROTTO_AT.x).toBeLessThan(maxX);
      expect(z - GROTTO_AT.z).toBeGreaterThan(minZ);
      expect(z - GROTTO_AT.z).toBeLessThan(maxZ);
    }
  });

  it('is told from an aquarium hall and from the open air', () => {
    expect(insideOf(start.x, start.z)).toBe('grotto');
    expect(insideOf(HALL_AT.x + 40, HALL_AT.z)).toBe('hall');
    expect(insideOf(ALTAR.way.x, ALTAR.way.z)).toBeUndefined();
    expect(isIndoors(start.z)).toBe(true);
  });
});

describe('what a page asks of the altar', () => {
  it('reads each request and nothing else', () => {
    const draw = { type: 'draw', relicId: 'clay-relic', rodId: 'driftwood-rod', instead: null };
    expect(readAltarRequest(draw)).toEqual(draw);
    expect(readAltarRequest({ ...draw, instead: 'quicktide', seed: 1 })).toEqual({
      ...draw,
      instead: 'quicktide',
    });
    expect(readAltarRequest({ type: 'enter' })).toEqual({ type: 'enter' });
    expect(readAltarRequest({ type: 'buy', relicId: 'clay-relic', count: 3 })).toBeDefined();
    for (const wrong of [
      undefined,
      'draw',
      { type: 'sing' },
      { ...draw, instead: undefined },
      { ...draw, relicId: 'Clay Relic' },
      { type: 'buy', relicId: 'clay-relic', count: 0 },
      { type: 'buy', relicId: 'clay-relic', count: 21 },
      { type: 'buy', relicId: 'clay-relic', count: 1.5 },
    ]) {
      expect(readAltarRequest(wrong)).toBeUndefined();
    }
  });
});

describe('the way down', () => {
  it('can be stood at on the knoll, and its keeper beside it, with the way up to the flame free', () => {
    const sea = new WalkMap(SEA_MAP);
    const { x, z } = ALTAR.way;
    expect(sea.fits(x, z)).toBe(true);
    const enid = TOWNSFOLK.people.find(({ id }) => id === ALTAR.grotto.keeper.person);
    if (!enid) throw new Error('No keeper');
    // Each has a button of its own: somebody at the arch is not talking to her.
    expect(Math.hypot(enid.x - x, enid.z - z)).toBeGreaterThan(enid.reach);
    // On foot from the landing.
    expect(sea.crossesWall(x, z, enid.x, enid.z, 0)).toBe(false);
  });
});
