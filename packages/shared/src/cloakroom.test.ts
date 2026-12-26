import { CLOAKROOM, ENCHANTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { cloaksFound, cloakWater, comesUp, givenUp, hangUp, readCloaks } from './cloakroom.ts';

const known = new Set(ENCHANTS.map(({ id }) => id));
const [a = '', b = '', c = ''] = known;
const none = readCloaks([], known);

describe('the Cloakroom', () => {
  it('keeps what hangs there and what was met, and drops what is no enchant any more', () => {
    const cloaks = { hung: [a, b], met: [b] };
    expect(readCloaks(cloaksFound(cloaks), known)).toEqual(cloaks);
    expect(readCloaks(['gone', `+${c}`, a, a], known)).toEqual({ hung: [a, c], met: [c] });
  });

  it('hangs each up once', () => {
    const one = hangUp(none, [a, a]);
    expect(one.hung).toEqual([a]);
    expect(hangUp(one, [a])).toBe(one);
  });

  it('finds what earlier draws left behind', () => {
    expect(givenUp([a, b, c], { rod: { first: b, second: c } })).toEqual([a]);
  });

  it('sends up those not met yet, and any once all have been', () => {
    const cloaks = { hung: [a, b, c], met: [a] };
    for (const roll of [0, 0.4, 0.999]) expect([b, c]).toContain(comesUp(cloaks, roll));
    expect(comesUp({ hung: [a], met: [a] }, 0.5)).toBe(a);
    expect(comesUp(none, 0.5)).toBeUndefined();
  });

  it('is another water only in its pool, and only while they swim', () => {
    const pool = { area: CLOAKROOM.area, habitat: CLOAKROOM.habitat };
    const elsewhere = { area: CLOAKROOM.area, habitat: 'kettle' };
    expect(cloakWater(CLOAKROOM, pool, true).habitat).toBe(CLOAKROOM.swimming);
    expect(cloakWater(CLOAKROOM, pool, false)).toBe(pool);
    expect(cloakWater(CLOAKROOM, elsewhere, true)).toBe(elsewhere);
  });
});
