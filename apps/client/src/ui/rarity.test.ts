import { FISH, RARITIES, TIERS, tierOf } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { inksOf, markOf, RAINBOW, RARITY_COLORS, rarityNamed, rarityOfFish } from './rarity';

const channel = (value: number): number => {
  const share = value / 255;
  return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
};
const lightness = (hex: string): number => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) =>
    channel(Number.parseInt(hex.slice(at, at + 2), 16)),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [low = 0, high = 0] = [lightness(a), lightness(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};
/** What names stand on: a panel, a row of a list, one that is chosen, and the darkest edge. */
const PANELS = ['#1c2a3a', '#1d2a3a', '#10202b'];
const CHOSEN = '#2c4058';

describe('how rare a fish is, and how high a thing stands', () => {
  it('has a colour and a shape of its own for each tier, the same as in the style sheet', () => {
    const shapes = TIERS.map(({ id }) =>
      [...(markOf(id)?.cells ?? [])].map((cell) => (cell ? '#' : '.')).join(''),
    );
    expect(new Set(shapes).size).toBe(TIERS.length);
    expect(shapes).not.toContain('');
    const colors = TIERS.map(({ id }) => RARITY_COLORS[id]);
    expect(new Set(colors).size).toBe(TIERS.length);
    for (const { id } of TIERS) {
      const rule = html.match(new RegExp(`\\[data-rarity='${id}'\\] \\{\\s*color: (#[0-9a-f]{6})`));
      expect(rule?.[1], id).toBe(RARITY_COLORS[id]);
    }
    for (const ink of RAINBOW) expect(html).toContain(`${ink} 0 `);
  });

  it('can be read on every panel, in each of its colours', () => {
    for (const { id } of TIERS) {
      for (const ink of [RARITY_COLORS[id], ...inksOf(id).slice(1)]) {
        for (const panel of PANELS) {
          expect(contrast(ink, panel), `${id} ${ink} on ${panel}`).toBeGreaterThan(4.5);
        }
        // The row that is chosen is lighter: enough for letters as large as these.
        expect(contrast(ink, CHOSEN), `${id} ${ink}`).toBeGreaterThan(3.5);
      }
    }
  });

  it('is known by its name too', () => {
    expect(rarityNamed('Mythic')).toBe('mythic');
    expect(rarityNamed('')).toBeUndefined();
    for (const { id, rarity } of FISH) expect(rarityOfFish(id)).toBe(rarity);
    expect(RARITIES.map(({ id }) => id as string)).not.toContain('trash');
    expect(tierOf('part', 'odd-boot')).toBe('trash');
  });
});
