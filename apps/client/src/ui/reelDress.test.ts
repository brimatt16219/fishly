import { REEL_BARS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import type { LinePicture } from '../boss/BossLine';
import { drawDressedLine, drawLine } from '../boss/drawLine';
import { drawReel, type ReelPicture } from './FishingHud';
import type { Sprite } from './pixelArt';
import { BarDress, DRESSED, dressed, inksOf, PLAIN_INKS, REEL_PALETTE } from './reelDress';

const WIDTH = 120;
const cellOf = (sprite: Sprite, x: number, y: number): number =>
  sprite.cells[y * sprite.width + x] ?? 0;
const PICTURES: ReelPicture[] = [
  { bar: 0.5, barWidth: 0.3, fish: 0.5, progress: 0.3, inside: true },
  { bar: 0.15, barWidth: 0.3, fish: 0.9, progress: 0.7, inside: false },
  { bar: 0.85, barWidth: 0.2, fish: 1, progress: 1, inside: false, inTheAir: true },
  { bar: 0.4, barWidth: 0.2, fish: 0.4, progress: 0, inside: true, held: true },
];

/** Every pixel inside the frame that is not the same in both, the first drawn alone and the second dressed. */
function changed(core: Sprite, whole: Sprite): string[] {
  const spots: string[] = [];
  for (let y = 2; y < core.height - 2; y++) {
    // Between the meter and the track there is only frame and nothing.
    if (y > 2 && y < 9) continue;
    for (let x = 2; x < core.width - 2; x++) {
      const own = cellOf(whole, x + DRESSED.side, y + DRESSED.head);
      if (own !== cellOf(core, x, y)) spots.push(`${x}, ${y}`);
    }
  }
  return spots;
}

/** What a row of the bar shows, whatever its colours. */
function shown(sprite: Sprite, inks: typeof PLAIN_INKS, y: number): string {
  let row = '';
  for (let x = 2; x < WIDTH - 2; x++) {
    const cell = cellOf(sprite, x, y);
    if (cell === inks.track) row += '.';
    else if (cell === inks.rest) row += '-';
    else row += cell === inks.fill || cell === inks.grain ? '+' : '#';
  }
  return row;
}

describe('a reel bar dressed by its rod', () => {
  it.each(Object.entries(REEL_BARS))('%s: is as large as any, and shows the same', (_, bar) => {
    const inks = inksOf(bar);
    for (const picture of PICTURES) {
      const [plain, own] = [drawReel(WIDTH, picture), drawReel(WIDTH, picture, inks)];
      const whole = dressed(own, bar);
      expect([own.width, own.height]).toEqual([plain.width, plain.height]);
      expect(whole.width).toBe(WIDTH + DRESSED.side * 2);
      // Its ends lie on the frame alone: nothing of the track or the meter is covered.
      expect(changed(own, whole)).toEqual([]);
      // The meter, and the row of the bar over every fish.
      for (const y of [2, 9]) {
        expect(shown(own, inks, y)).toBe(shown(plain, PLAIN_INKS, y));
      }
    }
  });

  it('leaves everything on the bar of a great fight as it is', () => {
    const attack = { shown: 0, from: 10, until: 60, low: 200, high: 600 };
    const picture = {
      bar: 0.4,
      width: 0.25,
      mark: 0.6,
      grip: 0.5,
      inside: false,
      held: false,
      step: 20,
      attacks: ['whirl', 'beam', 'hands'].map((kind) => ({ ...attack, kind })),
    } as unknown as LinePicture;
    const plain = drawLine(WIDTH, picture, false);
    const dress = new BarDress();
    for (const rod of Object.keys(REEL_BARS)) {
      dress.wear(rod);
      const own = drawDressedLine(dress, 0, WIDTH, picture, false);
      expect(changed(plain, own)).toEqual([]);
    }
  });

  it('is plain for whoever wants it so, and still for whoever asked for calm', () => {
    const dress = new BarDress();
    expect(dress.bar).toBeUndefined();
    dress.wear('quickmatch-rod');
    expect(dress.bar?.crest.length).toBeGreaterThan(1);
    expect(dress.picture(0.3)).toBe(1);
    dress.calm = true;
    expect(dress.picture(0.3)).toBe(0);
    dress.plain = true;
    expect(dress.bar).toBeUndefined();
    dress.plain = false;
    dress.wear('no-such-rod');
    expect(dress.key(0)).toBe('');
  });

  it('is painted in colours that there are', () => {
    for (const bar of Object.values(REEL_BARS)) {
      for (const picture of PICTURES) {
        const { cells } = dressed(drawReel(WIDTH, picture, inksOf(bar)), bar);
        expect(Math.max(...cells)).toBeLessThan(REEL_PALETTE.length);
      }
    }
  });
});
