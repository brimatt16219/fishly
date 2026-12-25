import type { RodStats } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  addToBook,
  type BookConditions,
  type BookRecord,
  bookEntry,
  masterySale,
  masteryTier,
  pageFinished,
  quickReels,
  readBookRequest,
} from './book.ts';
import { catchTable } from './catch.ts';
import { masterTitle, titleEarned, titleWords } from './titles.ts';

const STARTER: RodStats = { lure: 0, luck: 0, control: 0, calm: 0, strength: 5 };
const NOW: BookConditions = { time: 'day', weather: 'clear', season: 'summer', rod: STARTER };

const record = (fishId: string, catches: number): BookRecord => ({
  fishId,
  catches,
  heaviestGrams: 500,
  giant: false,
  tiny: false,
  shiny: false,
  blessed: false,
  coats: [],
  sinceShiny: catches,
});

describe('the collection book', () => {
  it('raises mastery at 10, 50, 200, 750 and 2,500 catches', () => {
    const tiers = [0, 1, 9, 10, 49, 50, 199, 200, 749, 750, 2499, 2500, 99_999].map((catches) =>
      masteryTier(catches, CONTENT.book),
    );
    expect(tiers).toEqual([0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
  });

  it('counts a catch, keeps the heaviest and remembers a Giant or a Tiny', () => {
    let book = addToBook(undefined, { fishId: 'dock-sprat', grams: 40, size: 'normal' });
    expect(book).toEqual({
      fishId: 'dock-sprat',
      catches: 1,
      heaviestGrams: 40,
      giant: false,
      tiny: false,
      shiny: false,
      blessed: false,
      coats: [],
      sinceShiny: 1,
    });
    book = addToBook(book, { fishId: 'dock-sprat', grams: 12, size: 'tiny' });
    book = addToBook(book, { fishId: 'dock-sprat', grams: 90, size: 'giant' });
    book = addToBook(book, { fishId: 'dock-sprat', grams: 50, size: 'normal' });
    expect(book).toEqual({
      fishId: 'dock-sprat',
      catches: 4,
      heaviestGrams: 90,
      giant: true,
      tiny: true,
      shiny: false,
      blessed: false,
      coats: [],
      sinceShiny: 4,
    });
  });

  it('remembers each variant caught, and counts afresh from a Shiny one', () => {
    const plain = { fishId: 'dock-sprat', grams: 40, size: 'normal' } as const;
    let book = addToBook(undefined, { ...plain, coat: 'glass' });
    book = addToBook(book, { ...plain, shiny: true, coat: 'mossback' });
    book = addToBook(book, { ...plain, blessed: true, coat: 'glass' });
    expect(book).toMatchObject({
      catches: 3,
      shiny: true,
      blessed: true,
      coats: ['glass', 'mossback'],
      sinceShiny: 1,
    });
  });

  it('tells its bait and a riddle at the first catch, and no more', () => {
    const entry = bookEntry(CONTENT, record('lantern-bream', 1), NOW);
    expect(entry).toEqual({
      ...record('lantern-bream', 1),
      tier: 0,
      nextTier: 10,
      riddle: 'It comes once the lamps are lit.',
      prefers: { bait: ['glow-grub'] },
    });
  });

  it('tells its hour next, and then the weather, an empty list meaning no preference', () => {
    const early = bookEntry(CONTENT, record('lantern-bream', 4), NOW);
    expect(early.prefers).toEqual({ bait: ['glow-grub'], time: ['dusk', 'night'] });
    const entry = bookEntry(CONTENT, record('lantern-bream', 10), NOW);
    expect(entry.tier).toBe(1);
    expect(entry.nextTier).toBe(50);
    expect(entry.prefers).toEqual({ bait: ['glow-grub'], time: ['dusk', 'night'], weather: [] });
    expect(entry.odds).toBeUndefined();
    // And with them how it looked before it was caught.
    expect(entry.outlines).toEqual(['fish']);
    expect(bookEntry(CONTENT, record('wickfish', 10), NOW).outlines).toEqual(['fish', 'great']);
  });

  it('adds the season last', () => {
    const entry = bookEntry(CONTENT, record('rain-mullet', 25), NOW);
    expect(entry.prefers).toEqual({
      time: [],
      weather: ['rain', 'fog', 'storm'],
      season: [],
      bait: ['shore-shrimp'],
    });
    expect(entry.odds).toBeUndefined();
  });

  it('shows the exact chance in every water at tier 3, as the catch rules give it', () => {
    const entry = bookEntry(CONTENT, record('kelp-wrasse', 200), NOW);
    const secret = CONTENT.secrets['kelp-wrasse'];
    expect(entry.odds?.map((row) => row.habitat)).toEqual(secret?.habitats);
    for (const row of entry.odds ?? []) {
      const table = catchTable(CONTENT, { area: 'lanternquay', habitat: row.habitat, ...NOW });
      expect(row.chance).toBe(table.find((chance) => chance.fish.id === 'kelp-wrasse')?.chance);
      expect(row.chance).toBeGreaterThan(0);
    }
  });

  it('gives a chance of nothing where the rod is too weak to hook it', () => {
    const weak = { ...NOW, rod: { ...STARTER, strength: 0.01 } };
    const entry = bookEntry(CONTENT, record('tidewarden', 2500), weak);
    expect(entry.tier).toBe(5);
    expect(entry.nextTier).toBeUndefined();
    expect(entry.odds?.every((row) => row.chance === 0)).toBe(true);
  });

  it('finishes a page only when every fish of the area is caught', () => {
    const all = new Set(CONTENT.fish.map((fish) => fish.id));
    expect(pageFinished(CONTENT.fish, 'lanternquay', (id) => all.has(id))).toBe(true);
    all.delete('tidewarden');
    expect(pageFinished(CONTENT.fish, 'lanternquay', (id) => all.has(id))).toBe(false);
    // An area with no fish yet has no page.
    const without = CONTENT.fish.filter(({ area }) => area !== 'godsdeep');
    expect(pageFinished(without, 'godsdeep', () => true)).toBe(false);
  });

  it('quick-reels Common and Uncommon fish from tier 3, and no others', () => {
    const quick = (rarity: Parameters<typeof quickReels>[0], catches: number) =>
      quickReels(rarity, catches, CONTENT.book);
    expect(quick('common', 199)).toBe(false);
    expect(quick('common', 200)).toBe(true);
    expect(quick('uncommon', 200)).toBe(true);
    for (const rarity of ['rare', 'epic', 'legendary'] as const) {
      expect(quick(rarity, 99_999)).toBe(false);
    }
  });

  it('adds 5% to what a species sells for from tier 3', () => {
    expect(masterySale(199, CONTENT.book)).toEqual([]);
    expect(masterySale(200, CONTENT.book)).toEqual([1.05]);
    expect(masterySale(9999, CONTENT.book)).toEqual([1.05]);
  });

  it('gives a title at 2,500 catches, in words from the game data', () => {
    const title = masterTitle('kelp-wrasse');
    expect(titleWords(title, CONTENT)).toBe('Kelp Wrasse Master');
    expect(titleEarned(title, CONTENT, () => 2499)).toBe(false);
    expect(titleEarned(title, CONTENT, () => 2500)).toBe(true);
    // Catches of another fish do not count.
    const others = (fishId: string) => (fishId === 'dock-sprat' ? 9999 : 0);
    expect(titleEarned(title, CONTENT, others)).toBe(false);
    for (const none of ['', 'kelp-wrasse', 'master:', 'master:sea-monster']) {
      expect(titleWords(none, CONTENT)).toBeUndefined();
      expect(titleEarned(none, CONTENT, () => 9999)).toBe(false);
    }
  });

  it('reads only a real book request', () => {
    expect(readBookRequest({ type: 'open' })).toEqual({ type: 'open' });
    for (const title of ['master:kelp-wrasse', null]) {
      expect(readBookRequest({ type: 'title', title })).toEqual({ type: 'title', title });
    }
    for (const junk of [
      undefined,
      null,
      'open',
      { type: 'close' },
      {},
      { type: 'title' },
      { type: 'title', title: 5 },
      { type: 'title', title: 'x'.repeat(65) },
    ]) {
      expect(readBookRequest(junk)).toBeUndefined();
    }
  });
});
