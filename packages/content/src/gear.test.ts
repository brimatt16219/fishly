import { describe, expect, it } from 'vitest';
import type { Part } from './gearTypes.ts';
import { CONTENT, validate } from './secret.ts';
import type { Content } from './types.ts';

/** What the checker says of the game data with some of it spoilt. */
const problemsWith = (change: Partial<Content>): string =>
  validate({ ...CONTENT, ...change }).join('\n');
const partsWith = (id: string, change: Partial<Part>): Partial<Content> => ({
  parts: CONTENT.parts.map((part) => (part.id === id ? { ...part, ...change } : part)),
});

describe('parts and relics', () => {
  it('are five to an area: two plain, two of named fish and one rare', () => {
    for (const area of new Set(CONTENT.parts.map((part) => part.area))) {
      const here = CONTENT.parts.filter((part) => part.area === area && part.from.by !== 'boss');
      expect(here, area).toHaveLength(5);
      expect(
        here.filter(({ from }) => from.by === 'species'),
        area,
      ).toHaveLength(2);
      const rare = here.filter(({ from }) => from.by === 'area' && from.every > CONTENT.stock.rare);
      expect(rare, area).toHaveLength(1);
    }
  });

  it('are refused with something wrong in them', () => {
    expect(problemsWith(partsWith('lamp-glass', { worth: 0 }))).toContain('worth');
    const missing = { by: 'species', fish: ['wickfish', 'no-such-fish'], every: 3 } as const;
    expect(problemsWith(partsWith('lamp-glass', { from: missing }))).toContain('no-such-fish');
    const alone = { by: 'species', fish: ['wickfish'], every: 3 } as const;
    expect(problemsWith(partsWith('lamp-glass', { from: alone }))).toContain('at least two fish');
    const away = { by: 'species', fish: ['wickfish', 'longhaul-tuna'], every: 3 } as const;
    expect(problemsWith(partsWith('lamp-glass', { from: away }))).toContain('lives in open-sea');
    const boss = { by: 'boss', boss: 'ithmere', count: 2 } as const;
    expect(problemsWith(partsWith('lamp-glass', { from: boss }))).toContain('never traded');
    expect(problemsWith(partsWith('sea-oak', { id: 'tarred-twine' }))).toContain('two things');
    expect(problemsWith({ relics: [] })).toContain('relic in the chests');
    const { stock } = CONTENT;
    expect(problemsWith({ stock: { ...stock, most: 5000 } })).toContain('most');
  });
});

describe('what gear gives', () => {
  const spoilt = (gives: NonNullable<Content['charms'][number]['gives']>): string =>
    problemsWith({
      charms: CONTENT.charms.map((charm, index) => (index === 0 ? { ...charm, gives } : charm)),
    });

  it('is held to its limits', () => {
    expect(spoilt({ nap: 1 })).toBe('');
    expect(spoilt({})).toContain('gives nothing');
    expect(spoilt({ coats: 9 })).toContain('gives.coats');
    expect(spoilt({ strike: { chance: 0.5, seconds: 3 } })).toContain('strike.seconds');
    expect(spoilt({ when: { stats: { lure: 5 } } })).toContain('never says when');
    expect(spoilt({ coat: { id: 'no-coat', chance: 0.1 } })).toContain('no-coat');
    expect(spoilt({ reel: { fill: 5 } })).toContain('reel.fill');
  });

  it('is asked what it is worth, if it is a rod that no shop sells', () => {
    const [first, second] = CONTENT.rods;
    if (!first || !second) throw new Error('No rods');
    const crafted = { ...second, path: 'crafted', soldIn: null, price: 0 } as const;
    const rods = CONTENT.rods.map((rod) => (rod === second ? crafted : rod));
    expect(problemsWith({ rods })).toContain('must say what it is worth');
  });
});
