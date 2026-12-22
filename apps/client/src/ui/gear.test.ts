import { readFileSync } from 'node:fs';
import { BAITS, BOBBERS, CHARMS, RODS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { slotWords } from './BagPanel';
import { baitWords, charmWords, earnWords, rodCoatWords, thingWords } from './gear';
import { GEAR_COLORS, gearIcon } from './gearIcons';

const bait = (id: string) => baitWords(BAITS.find((entry) => entry.id === id) ?? never(id));
const charm = (id: string) => charmWords(CHARMS.find((entry) => entry.id === id) ?? never(id));
const never = (id: string): never => {
  throw new Error(`No ${id}`);
};

describe('gear on the page', () => {
  it('has a picture for every bait and charm, in known colours', () => {
    for (const { id } of [...BAITS, ...CHARMS]) {
      const icon = gearIcon(id);
      if (!icon) throw new Error(`${id} has no picture`);
      expect(icon.width, id).toBe(12);
      expect(icon.height, id).toBe(12);
      for (const cell of icon.cells) expect(cell).toBeLessThan(GEAR_COLORS.length);
    }
  });

  it('has a model for every rod and bobber', () => {
    const file = new URL('../../public/models/catalog.json', import.meta.url);
    const catalog = JSON.parse(readFileSync(file, 'utf8')) as { models: { name: string }[] };
    const names = new Set(catalog.models.map((model) => model.name));
    for (const { id } of BOBBERS) expect(names, id).toContain(`bobber-${id}`);
    for (const { id } of RODS) expect(names, id).toContain(id);
  });

  it('says what each does', () => {
    expect(bait('lugworm')).toBe('Fish that like it bite 60% more');
    expect(bait('eel-strip')).toBe('Fish that like it bite twice as often. Calm -8');
    expect(bait('peppered-prawn')).toMatch(/chance of Peppered$/);
    expect(charm('moth-jar')).toContain('at dusk and night');
    expect(charm('salt-compass')).toBe('Lure +12 in the Open Sea');
    expect(charm('keepers-pebble')).toBe('Luck +20 at Coral Steps');
    expect(RODS.flatMap(rodCoatWords)).toEqual([
      'Turns 20% of plain fish Reefgrown, wherever you fish',
    ]);
    expect(charm('bait-tin')).toBe('Keeps the bait 25% of the time');
    for (const entry of BAITS) expect(baitWords(entry), entry.id).not.toBe('');
    for (const entry of CHARMS) expect(charmWords(entry), entry.id).not.toBe('');
  });

  it('says how each is earned', () => {
    expect(earnWords({ by: 'catches', catches: 300 })).toBe('Land 300 fish');
    expect(earnWords({ by: 'page', area: 'lanternquay' })).toBe(
      'Catch every fish on the Lanternquay page of the book',
    );
    expect(earnWords({ by: 'page', area: 'coral-steps', share: 0.5 })).toBe(
      'Catch 9 of the 17 fish on the Coral Steps page of the book',
    );
    expect(earnWords({ by: 'mastery', tier: 5, species: 1 })).toBe('Catch one species 2,500 times');
    expect(thingWords({ kind: 'charm', id: 'moth-jar' })).toBe('Moth Jar charm');
    expect(thingWords({ kind: 'boat', id: 'paper-ship' })).toBe('Paper Ship');
  });

  it('counts charm slots', () => {
    expect(slotWords(0, 1)).toBe('First slot at level 10');
    expect(slotWords(1, 12)).toBe('Worn 1 of 1   Next slot at level 40');
    expect(slotWords(2, 100)).toBe('Worn 2 of 3');
  });
});
