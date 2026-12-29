import { FISH } from '@fishly/content';
import { type FirstsMessage, PRIVACY, ROOM } from '@fishly/shared';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { quests, speciesProgress } from '../db/schema.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The page of Firsts and the pennants, through real connections and a real database. */
const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

type Has = Extract<FirstsMessage, { type: 'firsts' }>;
type Fly = Extract<FirstsMessage, { type: 'pennants' }>;

const hasOf = (page: Page): Map<string, number> =>
  new Map(page.last<Has>(ROOM.firsts, 'firsts')?.has ?? []);
const flying = (page: Page): Fly['fly'] => page.last<Fly>(ROOM.firsts, 'pennants')?.fly ?? [];
const clock = (page: Page, change: object): void => page.room.send(ROOM.clock, change);

const LEGEND = FISH.find(({ rarity }) => rarity === 'legendary')?.id ?? '';
const COMMON = FISH.find(({ rarity }) => rarity === 'common')?.id ?? '';

/** The room shows a landed fish, as it does after every reveal. */
function reveal(page: Page, fishId: string): void {
  const room = page.server as unknown as { show: (id: string, sight: object) => void };
  const fish = { fishId, grams: 900, size: 'normal', value: 1, xp: 1, clean: true, isNew: false };
  page.seat.water = {
    ...{ area: 'lanternquay', habitat: 'harbour', time: 'day', weather: 'clear' },
    ...{ shoal: false, baited: false, rod: 'driftwood-rod' },
  };
  room.show.call(page.server, page.id, { type: 'landed', fish });
}

describe('the page of Firsts', () => {
  it('writes one down as it comes, once, with its day', async () => {
    const page = await pages.join('firsts-rain');
    clock(page, { weather: 'rain' });
    await until(() => hasOf(page).has('rain'), 'the rain');
    const day = hasOf(page).get('rain') ?? 0;
    expect(day).toBeGreaterThan(20_000);
    const told = page.count(ROOM.firsts, 'got');
    await new Promise((done) => setTimeout(done, 2500));
    expect(page.count(ROOM.firsts, 'got')).toBe(told);
    const [row] = await pages.database.db
      .select()
      .from(quests)
      .where(and(eq(quests.playerId, page.playerId), eq(quests.questId, 'firsts')));
    expect(row?.found).toContain(`rain:${day}`);
    clock(page, { weather: 'clear' });
  });

  it('counts what was done before the page was there, for no day', async () => {
    const page = await pages.join('firsts-old');
    const { playerId } = page;
    await page.leave();
    const { db } = pages.database;
    await db.delete(quests).where(and(eq(quests.playerId, playerId), eq(quests.questId, 'firsts')));
    await db.insert(speciesProgress).values({
      ...{ playerId, fishId: LEGEND, catches: 120, heaviestGrams: 5000 },
      firstCaughtAt: new Date('2026-03-03T12:00:00Z'),
    });
    const again = await pages.join('firsts-old');
    await until(() => hasOf(again).has('legendary'), 'the old catches');
    expect(hasOf(again).get('legendary')).toBe(0);
    expect(hasOf(again).get('hundred-fish')).toBe(0);
    expect(hasOf(again).has('thousand-fish')).toBe(false);
    // And the day of the first catch is in the book.
    expect(again.seat.book.get(LEGEND)?.firstAt).toBe(Date.parse('2026-03-03T12:00:00Z'));
  });

  it('counts a fish only as it is shown, and one that nobody struck', async () => {
    const page = await pages.join('firsts-fish');
    reveal(page, LEGEND);
    await until(() => hasOf(page).has('driftwood-legend'), 'the legend');
    expect(hasOf(page).has('clean')).toBe(true);
    expect(hasOf(page).has('missed')).toBe(false);
    // And its pennant goes with it.
    await page.leave();
  });
});

describe('a pennant', () => {
  it('flies for everybody until dusk, and for nobody that was blocked', async () => {
    const [a, b, c] = await Promise.all([
      pages.join('pennant-a'),
      pages.join('pennant-b'),
      pages.join('pennant-c'),
    ]);
    clock(a, { hour: 12 });
    c.seat.blocks.push({
      id: 'x',
      accountId: a.seat.accountId ?? '',
      playerIds: [a.playerId],
      name: 'a',
    });
    reveal(a, COMMON);
    reveal(a, LEGEND);
    await until(() => flying(b).length === 1, 'the pennant');
    expect(flying(b)[0]).toMatchObject({ fishId: LEGEND, grams: 900 });
    expect(flying(a)).toHaveLength(1);
    expect(flying(c)).toHaveLength(0);
    const first = flying(b)[0]?.id;
    // A second one takes the place of the first.
    reveal(a, LEGEND);
    await until(() => flying(b)[0]?.id !== first, 'the second');
    expect(flying(b)).toHaveLength(1);
    // Its player would rather keep it to themselves.
    const privacy = { ...PRIVACY, pennants: false };
    a.room.send(ROOM.people, { type: 'privacy', privacy });
    await until(() => flying(b).length === 0, 'it to be kept');
    expect(flying(a)).toHaveLength(1);
    const room = a.server as unknown as { firsts: { turned(from: number, to: number): void } };
    room.firsts.turned(17.99, 18.01);
    await until(() => flying(a).length === 0, 'dusk');
  });
});
