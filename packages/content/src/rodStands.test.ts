import { expect, it } from 'vitest';
import { QUESTS, ROD_STANDS, RODS, TOWNSFOLK } from './index.ts';

it('stands only rods in the world that are earned, each once, and in nobody’s place', () => {
  expect(ROD_STANDS.length).toBeGreaterThanOrEqual(6);
  expect(new Set(ROD_STANDS.map(({ rod }) => rod)).size).toBe(ROD_STANDS.length);
  for (const { rod: id, x, z, lean } of ROD_STANDS) {
    const rod = RODS.find((one) => one.id === id);
    expect(rod?.soldIn, id).toBeNull();
    expect(rod?.earn || QUESTS.some(({ prize }) => prize.rod === id), id).toBeTruthy();
    expect(Math.abs(lean)).toBeLessThanOrEqual(20);
    const near = TOWNSFOLK.people.filter((one) => Math.hypot(one.x - x, one.z - z) < 0.9);
    expect(
      near.map((one) => one.id),
      id,
    ).toEqual([]);
  }
});
