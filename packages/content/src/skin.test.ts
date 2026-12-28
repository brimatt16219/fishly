import { describe, expect, it } from 'vitest';
import { FISH, MASTER_LINES, SHINY_OWN } from './index.ts';
import type { FishLook } from './types.ts';

const ids = new Set(FISH.map(({ id }) => id));
const PLAIN = ['common', 'uncommon'];

/** A picture whose letters all have a colour, and that lies on the body. */
const faults = ({ picture, company = [] }: Partial<FishLook>): string[] => {
  const found: string[] = [];
  if (picture) {
    const { rows, inks, from, to, top = 0, bottom = 1 } = picture;
    const letters = new Set(rows.join('').replaceAll('.', ''));
    for (const letter of letters) if (inks[letter] === undefined) found.push(`no ink ${letter}`);
    for (const letter of Object.keys(inks)) if (!letters.has(letter)) found.push(`idle ${letter}`);
    if (from >= to || top >= bottom || from < 0 || to > 1) found.push('lies off the fish');
  }
  for (const { size, at, up } of company) {
    if (size <= 0.2 || size > 1) found.push('company that is too small or too large');
    // Two bodies in one place show as one with too many fins.
    if (Math.abs(up) < 0.2 && at > -0.1 && at < 1.1) found.push('company inside the fish');
  }
  return found;
};

describe('what a fish has besides its body', () => {
  it('has a second line for every Common and Uncommon fish, and for none that is not there', () => {
    const without = FISH.filter(({ id, rarity }) => PLAIN.includes(rarity) && !MASTER_LINES[id]);
    expect(without.map(({ id }) => id)).toEqual([]);
    expect(Object.keys(MASTER_LINES).filter((id) => !ids.has(id))).toEqual([]);
    const lines = Object.values(MASTER_LINES);
    expect(new Set(lines).size).toBe(lines.length);
    expect(lines.filter((line) => line.length > 90)).toEqual([]);
  });

  it('gives a part of its own to about one Shiny fish in ten', () => {
    const own = Object.entries(SHINY_OWN);
    expect(own.filter(([id]) => !ids.has(id)).map(([id]) => id)).toEqual([]);
    expect(own.length / FISH.length).toBeGreaterThan(0.09);
    expect(own.length / FISH.length).toBeLessThan(0.12);
    for (const [id, { look }] of own) expect([id, ...faults(look)]).toEqual([id]);
  });

  it('draws pictures and company that can be seen', () => {
    for (const { id, look } of FISH) {
      expect([id, ...faults(look), ...faults(look.byHour?.look ?? {})]).toEqual([id]);
    }
  });
});
