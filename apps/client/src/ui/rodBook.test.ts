import { RODS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { rodSource } from './rodBook';

describe('the book of rods', () => {
  it('says of every rod where it comes from', () => {
    const vague = RODS.filter((rod) => rodSource(rod).startsWith('Somebody hands it over'));
    expect(vague.map(({ id }) => id)).toEqual([]);
  });

  it('gives the price of a rod that is sold', () => {
    const sold = RODS.find((rod) => rod.soldIn !== null && rod.price > 0);
    expect(sold && rodSource(sold)).toMatch(/^Sold on .+ for [\d,]+ coins/);
  });
});
