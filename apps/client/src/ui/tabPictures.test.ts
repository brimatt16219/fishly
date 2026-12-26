import { AREAS, BOSSES, FISH, RECIPES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { areaPicture } from './areaPictures';
import { drawnWith } from './gearIcons';
import { TAB_PICTURES } from './tabPictures';
import { tabsAcross } from './tabsAcross';

const all = Object.entries<readonly string[]>(TAB_PICTURES);

describe('the pictures on tabs', () => {
  it.each(all)('%s has even rows, fits a tab and uses only known colours', (_name, rows) => {
    const wide = rows[0]?.length ?? 0;
    expect(wide).toBeLessThanOrEqual(14);
    expect(rows.length).toBeLessThanOrEqual(14);
    expect(rows.every((row) => row.length === wide)).toBe(true);
    expect(rows.join('')).toMatch(/^[.kwreopylgabvmntsi]+$/);
  });

  /** The share of pixels, laid middle on middle, that only one of two outlines has. */
  const unlike = (a: readonly string[], b: readonly string[]): number => {
    const inkAt = (rows: readonly string[]) => {
      const { width, height, cells } = drawnWith(rows, 'k');
      const [left, top] = [(16 - width) >> 1, (16 - height) >> 1];
      return (x: number, y: number) =>
        x >= left &&
        y >= top &&
        x < left + width &&
        y < top + height &&
        cells[(y - top) * width + x - left] !== 0;
    };
    const [one, other] = [inkAt(a), inkAt(b)];
    let [apart, either] = [0, 0];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (one(x, y) !== other(x, y)) apart++;
        if (one(x, y) || other(x, y)) either++;
      }
    }
    return apart / either;
  };

  const windows: Record<string, (keyof typeof TAB_PICTURES)[]> = {
    bag: ['fish', 'rods', 'bait', 'bobbers', 'charms', 'parts', 'traps', 'drawers', 'weather'],
    shop: ['rods', 'bait', 'bobbers', 'bags'],
    quests: ['underWay', 'wanted', 'places', 'done', 'week', 'eight'],
    tank: ['fish', 'decorate', 'habitats'],
    keeper: ['earnings', 'tanks', 'habitats', 'decor', 'doors'],
    people: ['here', 'friends', 'guild', 'members', 'news', 'run'],
    boards: ['rating', 'catches', 'rarest', 'heaviest'],
    crew: ['tallies', 'ranks'],
    looks: [
      'body',
      'face',
      'hair',
      'hat',
      'top',
      'bottom',
      'shoes',
      'extras',
      'neck',
      'back',
      'trails',
      'crates',
    ],
    ownStalls: ['stalls', 'earnings', 'bags'],
  };
  it.each(Object.entries(windows))('of the window %s are unlike in outline', (_name, ids) => {
    ids.forEach((id, i) => {
      for (const other of ids.slice(i + 1)) {
        const share = unlike(TAB_PICTURES[id], TAB_PICTURES[other]);
        expect(share, `${id} and ${other}`).toBeGreaterThan(0.12);
      }
    });
  });

  it('has one of its own for every page of the book and of the workbench', () => {
    const pages = [
      ...AREAS.map(({ id }) => id as string).filter((id) => FISH.some(({ area }) => area === id)),
      ...BOSSES.map(({ id }) => id as string),
    ];
    const pictures = pages.map(areaPicture);
    expect(pictures).not.toContain('places');
    expect(new Set(pictures).size).toBe(pages.length);
    for (const { area } of RECIPES) expect(areaPicture(area)).not.toBe('places');
  });
});

describe('a row of tabs', () => {
  it('goes on in rows as even as can be', () => {
    expect(tabsAcross(5, 8)).toBe(5);
    expect(tabsAcross(8, 8)).toBe(8);
    expect(tabsAcross(10, 8)).toBe(5);
    expect(tabsAcross(19, 8)).toBe(7);
    expect(tabsAcross(19, 16)).toBe(10);
  });
});
