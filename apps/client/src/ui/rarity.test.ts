import { FISH, RARITIES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { markOf, RARITY_COLORS, rarityNamed, rarityOfFish } from './rarity';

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

describe('how rare a fish is', () => {
  it('has a colour and a shape of its own for each rarity, the same as in the style sheet', () => {
    const shapes = RARITIES.map(({ id }) => markOf(id)?.cells.join(''));
    expect(new Set(shapes).size).toBe(RARITIES.length);
    expect(shapes).not.toContain(undefined);
    const colors = RARITIES.map(({ id }) => RARITY_COLORS[id]);
    expect(new Set(colors).size).toBe(RARITIES.length);
    for (const { id } of RARITIES) {
      const rule = html.match(new RegExp(`\\[data-rarity='${id}'\\] \\{\\s*color: (#[0-9a-f]{6})`));
      expect(rule?.[1], id).toBe(RARITY_COLORS[id]);
    }
  });

  it('can be read on the panels', () => {
    for (const { id } of RARITIES) {
      expect(contrast(RARITY_COLORS[id] ?? '#000000', '#1d2a3a'), id).toBeGreaterThan(4.5);
    }
  });

  it('is known by its name too', () => {
    expect(rarityNamed('Mythic')).toBe('mythic');
    expect(rarityNamed('')).toBeUndefined();
    for (const { id, rarity } of FISH) expect(rarityOfFish(id)).toBe(rarity);
  });
});
