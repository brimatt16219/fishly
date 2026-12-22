import { AQUARIUM } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { baitList, dayWords, hoursLong } from './hallWords';
import { stickerPicture } from './stickers';

const plain = (words: string): string => words.replaceAll('\u00a0', ' ');

describe('what the page says of an aquarium', () => {
  it('gives a stretch of hours in hours and minutes', () => {
    expect(plain(hoursLong(0))).toBe('0 min');
    expect(plain(hoursLong(0.5))).toBe('30 min');
    expect(plain(hoursLong(12))).toBe('12 h');
    expect(plain(hoursLong(7 + 1 / 3))).toBe('7 h 20 min');
  });

  it('gives a day in words, the same in every time zone', () => {
    expect(dayWords('2026-12-22')).toBe('22 December');
    expect(dayWords('no day')).toBe('no day');
  });

  it('names the bait that was found', () => {
    expect(
      baitList([
        { id: 'lugworm', count: 12 },
        { id: 'glow-grub', count: 3 },
      ]),
    ).toBe('Lugworm x12, Glow Grub x3');
  });

  it('has a picture for every sticker', () => {
    for (const { id } of AQUARIUM.guestBook.stickers) expect(stickerPicture(id)).toBeDefined();
  });
});
