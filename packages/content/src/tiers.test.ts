import { describe, expect, it } from 'vitest';
import {
  AQUARIUM,
  BAGS,
  BAITS,
  BOATS,
  BOBBERS,
  CHARMS,
  LOOKS,
  type LookStylePart,
  NETS,
  PARTS,
  RELICS,
  RODS,
  TIER_IDS,
  TRAPS,
  tierOf,
  tierOfLook,
} from './index.ts';
import { CONTENT, type Content, validate } from './secret.ts';

const problemsWith = (change: Partial<Content>): string =>
  validate({ ...CONTENT, ...change }).join('\n');

describe('the tier of a thing', () => {
  it('is there for everything a player can own', () => {
    const all = [
      ...RODS.map(({ id }) => tierOf('rod', id)),
      ...BAITS.map(({ id }) => tierOf('bait', id)),
      ...BOBBERS.map(({ id }) => tierOf('bobber', id)),
      ...CHARMS.map(({ id }) => tierOf('charm', id)),
      ...PARTS.map(({ id }) => tierOf('part', id)),
      ...RELICS.map(({ id }) => tierOf('relic', id)),
      ...BOATS.map(({ id }) => tierOf('boat', id)),
      ...BAGS.map(({ id }) => tierOf('bag', id)),
      ...TRAPS.kinds.map(({ id }) => tierOf('trap', id)),
      ...NETS.kinds.map(({ id }) => tierOf('net', id)),
      ...AQUARIUM.decor.map(({ id }) => tierOf('decor', id)),
      ...Object.entries(LOOKS.styles).flatMap(([part, styles]) =>
        styles.map(({ id }) => tierOfLook(part as LookStylePart, id)),
      ),
    ];
    for (const tier of all) expect(TIER_IDS).toContain(tier);
    expect(tierOf('rod', 'no-such-rod')).toBeUndefined();
  });

  it('follows from how far up the climb one comes by it', () => {
    const rods = ['quayside-rod', 'stairwright-rod', 'ferrypole-rod', 'cradlerail-rod'];
    expect(rods.map((id) => tierOf('rod', id))).toEqual(['common', 'uncommon', 'rare', 'epic']);
    expect(tierOf('rod', 'slowfrost-rod')).toBe('legendary');
    // By their price, where that is all there is to go by.
    expect(tierOf('bobber', 'bath-duck')).toBe('common');
    expect(tierOf('bobber', 'pocket-volcano')).toBe('legendary');
    expect(tierOf('decor', 'sleeping-giant')).toBe('mythic');
    // By what earns them.
    expect(tierOf('charm', 'keepers-pebble')).toBe('rare');
    expect(tierOfLook('hat', 'straw')).toBe('common');
    expect(tierOfLook('back', 'rays')).toBe('legendary');
    // What is seldom found stands higher than what lies about beside it.
    expect(tierOf('part', 'drowned-silver')).toBe('epic');
    expect(tierOf('part', 'singing-reed')).toBe('rare');
    expect(tierOf('relic', 'star-relic')).toBe('exotic');
    expect(tierOf('boat', 'old-galleon')).toBe('exotic');
  });

  it('never falls as a bag, a boat of one fleet or a rod of the main path gets dearer', () => {
    const rank = (tier: string | undefined): number =>
      (TIER_IDS as readonly string[]).indexOf(tier ?? '');
    const rises = (tiers: (string | undefined)[]): void => {
      tiers.slice(1).forEach((tier, i) => {
        expect(rank(tier)).toBeGreaterThanOrEqual(rank(tiers[i]));
      });
    };
    const byPrice = <T extends { price: number }>(list: readonly T[]): T[] =>
      [...list].sort((a, b) => a.price - b.price);
    rises(byPrice(BAGS).map(({ id }) => tierOf('bag', id)));
    rises(byPrice(RODS.filter(({ path }) => path === 'main')).map(({ id }) => tierOf('rod', id)));
    for (const fleet of ['working', 'fast', 'deck']) {
      const boats = BOATS.filter((boat) => boat.fleet === fleet);
      rises(byPrice(boats).map(({ id }) => tierOf('boat', id)));
    }
    rises(byPrice(BOBBERS.filter((one) => one.price > 0)).map(({ id }) => tierOf('bobber', id)));
  });

  it('is Trash for what the sea did not want and for nothing else', () => {
    const trash = PARTS.filter(({ id }) => tierOf('part', id) === 'trash').map(({ id }) => id);
    expect(trash).toEqual(['bent-hook', 'odd-boot']);
    const dear = CONTENT.parts.map((one) => (one.id === 'odd-boot' ? { ...one, worth: 500 } : one));
    expect(problemsWith({ parts: dear })).toContain('Part "odd-boot": worth is 500');
    const drops = { by: 'area', every: 150 } as const;
    const scarce = CONTENT.parts.map((one) =>
      one.id === 'odd-boot' ? { ...one, from: drops } : one,
    );
    expect(problemsWith({ parts: scarce })).toContain('junk comes beside any fish');
  });
});

describe('wonders', () => {
  it('may be needed by nobody', () => {
    const asks = (change: Partial<Content>): string => problemsWith(change);
    const rungs = [{ from: 0, rarities: ['secret'] }] as const;
    expect(asks({ requests: { ...CONTENT.requests, rungs } })).toContain('people ask for them');
    const charms = CONTENT.charms.map((one) =>
      one.id === 'moth-jar' ? { ...one, earn: { by: 'rarity', rarity: 'divine' } as const } : one,
    );
    expect(asks({ charms })).toContain('Wonders: the prize "moth-jar" asks for one.');
    const parts = CONTENT.parts.map((one) =>
      one.id === 'lamp-glass'
        ? {
            ...one,
            from: { by: 'species', fish: ['wickfish', 'last-ferry-home'], every: 3 } as const,
          }
        : one,
    );
    expect(asks({ parts })).toContain('the part "lamp-glass" needs "last-ferry-home"');
  });
});
