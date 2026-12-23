import { HUNTS } from '@fishly/content';
import type { HuntRecord } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { drawHuntStrength } from './HuntHud';
import { hasBeast } from './HuntsShow';
import { huntLines, keepsakes, sightingLines } from './huntWords';

const [first] = HUNTS.hunts;
if (!first) throw new Error('No hunts');

describe('every hunt', () => {
  it.each(HUNTS.hunts.map((hunt) => [hunt.id, hunt] as const))(
    '%s has a picture, keepsakes and a page',
    (id, hunt) => {
      expect(hasBeast(id)).toBe(true);
      const gifts = keepsakes(id);
      expect(gifts.length).toBeGreaterThanOrEqual(2);
      expect(gifts.map(({ landings }) => landings)).toEqual([3, 7]);
      // Before one is landed the page says where it comes to, and neither its name nor its keepsakes'.
      const before = huntLines(hunt, undefined).join(' ');
      expect(before).toContain(hunt.words.where);
      expect(before).not.toContain(hunt.name);
      for (const { name } of gifts) expect(before).not.toContain(name);
    },
  );
});

it('says of a landed one when, with whom and what is still to come of it', () => {
  const record: HuntRecord = {
    hunt: first.id,
    met: 5,
    landings: 4,
    firstLanded: Date.UTC(2026, 11, 23, 15),
    company: 3,
  };
  const lines = huntLines(first, record);
  expect(lines).toContain('Landed 4 times, first on 23/12/2026, with 2 others');
  expect(lines).toContain('Helped with it once more');
  const [third, seventh] = keepsakes(first.id);
  expect(lines).toContain(`${third?.name}: yours`);
  expect(lines).toContain(`${seventh?.name} of its own for landing 7: 4 so far`);
});

it('tells the notice board where and when, and how near a meter is', () => {
  expect(
    sightingLines([
      { where: 'There', within: -20 },
      { where: 'Here', within: 700 },
      { where: 'The fen', full: 0.4 },
      { where: 'The sea', weather: 'fog' },
    ]),
  ).toEqual([
    'Something great: There, now.',
    'Something great: Here, in 12 minutes.',
    'Something stirs: The fen. 40% of the way.',
    'Something waits for fog: The sea.',
  ]);
});

it('draws what is left of one within the width given, with a bell for each meeting', () => {
  const picture = { strength: 0.5, tired: 0.7, won: 1, open: true };
  const shell = drawHuntStrength(90, { ...picture, kind: 'yawn', of: 1 });
  const whale = drawHuntStrength(90, { ...picture, kind: 'meetings', of: 3 });
  expect(shell.width).toBe(90);
  expect(whale.height).toBeGreaterThan(shell.height);
  expect(whale.cells).toHaveLength(whale.width * whale.height);
});
