import { FISH, UNLANDED } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { ROOM, type UnlandedMessage } from '@fishly/shared';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { items, lostFish, players, quests } from '../db/schema.ts';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The Unlanded, through real connections and a real database. */
const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

const of = (rare: string): string => {
  const fish = FISH.find(({ rarity, area }) => rarity === rare && area === 'lanternquay');
  if (!fish) throw new Error('No fish to lose');
  return fish.id;
};
const RARE = of('rare');
const EPIC = of('epic');

type Lost = Extract<UnlandedMessage, { type: 'lost' }>;
type Pool = Pick<Water, 'told' | 'lone'>;
/** The room's own side of it, for what no page can ask. */
const inside = (page: Page) =>
  page.server as unknown as {
    save: (id: string, change: object) => void;
    unlanded: {
      water(seat: unknown, water: object): Pool;
      lost(seat: unknown, loss: object): void;
    };
  };

const lose = async (page: Page, fishId: string): Promise<Lost> => {
  const before = page.count(ROOM.unlanded, 'lost');
  page.room.send(ROOM.clock, { unlanded: { lose: fishId } });
  await until(() => page.count(ROOM.unlanded, 'lost') > before, 'a fish lost');
  return page.last<Lost>(ROOM.unlanded, 'lost') as Lost;
};
const sit = (page: Page): void => page.stand(UNLANDED.chair.x, UNLANDED.chair.z);
const tell = (page: Page, fish: string, said = ['looked']): Promise<UnlandedMessage> =>
  page.ask<UnlandedMessage>(ROOM.unlanded, { type: 'tell', fish, said }, 'told', 'refused');
const take = (page: Page): Promise<UnlandedMessage> =>
  page.ask<UnlandedMessage>(ROOM.unlanded, { type: 'take' }, 'card', 'refused');
const pool = (page: Page): Pool =>
  inside(page).unlanded.water(page.seat, { habitat: UNLANDED.pool });
const rows = (page: Page) =>
  pages.database.db.select().from(lostFish).where(eq(lostFish.playerId, page.playerId));
const kept = (page: Page) =>
  pages.database.db
    .select()
    .from(items)
    .where(and(eq(items.playerId, page.playerId), eq(items.kind, 'fish')));

const landed = ({ fishId, grams, size, said }: NonNullable<Pool['told']>) => ({
  ...{ fishId, grams, size, said, value: 10, xp: 5, clean: true, isNew: false },
});
const land = (page: Page, told: NonNullable<Pool['told']>): void =>
  inside(page).save.call(page.server, page.id, {
    ...{ type: 'catch', fish: landed(told), drops: [], told: told.id },
  });

/** Somebody who has told of one fish, and what is in the pool for them. */
async function teller(key: string, fishId = RARE, said = ['looked']) {
  const page = await pages.join(key);
  const id = (await lose(page, fishId)).fish[0]?.id ?? '';
  sit(page);
  await tell(page, id, said);
  return { page, id };
}

describe('the Unlanded', () => {
  it('sends nothing to somebody who has lost nothing', async () => {
    const page = await pages.join('unl-new');
    expect(page.heard[ROOM.unlanded]).toBeUndefined();
    expect(pool(page)).toEqual({});
    expect(await take(page)).toEqual({ type: 'refused', problem: 'none' });
  });

  it('lays a card at the first loss, which begins the quest once', async () => {
    const page = await pages.join('unl-card');
    const { fish } = await lose(page, RARE);
    expect(page.last(ROOM.unlanded, 'card')).toEqual({ type: 'card', is: 'lying' });
    expect(fish).toHaveLength(1);
    expect(fish[0]).toMatchObject({ rarity: 'rare', how: 'slipped', said: [] });
    // The page is never told which it was.
    expect(JSON.stringify(page.heard[ROOM.unlanded])).not.toContain(RARE);
    expect(await take(page)).toEqual({ type: 'card', is: 'taken' });
    // Whoever has only just begun gets the quest as well.
    expect([...page.seat.quests.taken].map(({ quest }) => quest)).toContain(UNLANDED.quest);
    expect(await take(page)).toEqual({ type: 'refused', problem: 'none' });
    await lose(page, EPIC);
    expect(page.count(ROOM.unlanded, 'card')).toBe(2);
    await page.leave();
    // It is all there again, and the card lies nowhere any more.
    const back = await pages.join('unl-card');
    await until(() => back.count(ROOM.unlanded, 'lost') > 0, 'the list again');
    expect(back.last(ROOM.unlanded, 'card')).toEqual({ type: 'card', is: 'taken' });
    expect(back.last<Lost>(ROOM.unlanded, 'lost')?.fish).toHaveLength(2);
  });

  it('keeps no small fish, none of a hunt, and no more than it has room for', async () => {
    const page = await pages.join('unl-many');
    const { unlanded } = inside(page);
    const water = { area: 'lanternquay', habitat: 'harbour' };
    const fish = { fishId: of('common'), grams: 100, size: 'normal', rarity: 'common' };
    unlanded.lost(page.seat, { fish, water, how: 'slipped' });
    expect(page.heard[ROOM.unlanded]).toBeUndefined();
    // The great fish of a hunt brings the card, and no more.
    const great = { ...fish, fishId: EPIC, rarity: 'epic' };
    unlanded.lost(page.seat, { fish: great, water: { ...water, hunt: {} }, how: 'slipped' });
    await until(() => page.count(ROOM.unlanded, 'card') === 1, 'a card');
    expect(page.count(ROOM.unlanded, 'lost')).toBe(0);
    for (let i = 0; i < UNLANDED.keeps + 3; i++) await lose(page, RARE);
    expect(page.last<Lost>(ROOM.unlanded, 'lost')?.fish).toHaveLength(UNLANDED.keeps);
    await page.leave();
    const back = await pages.join('unl-many');
    expect(await rows(back)).toHaveLength(UNLANDED.keeps);
  });

  it('hears a story in the chair only, and once', async () => {
    const page = await pages.join('unl-tell');
    const id = (await lose(page, RARE)).fish[0]?.id ?? '';
    page.stand(0, 0);
    expect(await tell(page, id)).toEqual({ type: 'refused', problem: 'away' });
    sit(page);
    expect(await tell(page, id, ['stilton'])).toEqual({ type: 'refused', problem: 'words' });
    expect(pool(page)).toEqual({});
    expect(await tell(page, id, ['looked', 'boat'])).toEqual({ type: 'told', fish: id });
    expect(await tell(page, id)).toEqual({ type: 'refused', problem: 'told' });
    expect(page.last<Lost>(ROOM.unlanded, 'lost')).toMatchObject({ told: 1 });
    // Not in the telling either.
    expect(JSON.stringify(page.heard[ROOM.unlanded])).not.toContain(RARE);
    // Somebody else's is no fish of theirs.
    const other = await pages.join('unl-other');
    sit(other);
    expect(await tell(other, id)).toEqual({ type: 'refused', problem: 'gone' });
  });

  it('gives the same fish back out of the pool, also after coming back, and once', async () => {
    const { page, id } = await teller('unl-land', RARE, ['looked', 'boat', 'knew']);
    await page.leave();
    const back = await pages.join('unl-land');
    const { told } = pool(back);
    const [row] = await rows(back);
    expect(told).toMatchObject({ id, fishId: RARE, grams: row?.grams });
    if (!told) throw new Error('Nothing in the pool');
    expect(told.said).toBeGreaterThan(told.grams);
    land(back, told);
    await until(() => back.last<Lost>(ROOM.unlanded, 'lost')?.landed === 1, 'it landed');
    expect(back.last<Lost>(ROOM.unlanded, 'lost')?.fish[0]?.landed).toEqual({
      fishId: RARE,
      grams: told.grams,
    });
    expect(pool(back)).toEqual({});
    await back.leave();
    const again = await pages.join('unl-land');
    expect((await rows(again))[0]?.landedAt).not.toBeNull();
    expect(await kept(again)).toHaveLength(1);
    expect(pool(again)).toEqual({});
  });

  it('writes no second catch of one lost fish, whatever is asked of the database', async () => {
    const { page } = await teller('unl-twice', EPIC);
    const { told } = pool(page);
    if (!told) throw new Error('Nothing in the pool');
    const { playerId } = page;
    land(page, told);
    await page.leave();
    /** All they own, of every kind, and what they are worth: a fish may bring a part with it. */
    const holds = async () => ({
      items: await pages.database.db.select().from(items).where(eq(items.playerId, playerId)),
      player: await pages.database.db.select().from(players).where(eq(players.id, playerId)),
      lost: await pages.database.db.select().from(lostFish).where(eq(lostFish.playerId, playerId)),
    });
    const before = await holds();
    const record = { quest: 'unlanded-card', step: 0, count: 1, found: ['9'], done: false };
    const again = pages.store.recordCatch(
      playerId,
      landed(told),
      '7b0f6a1e-1d3c-4c55-9c53-3c1a2b4d5e6f',
      { told: { id: told.id, at: Date.now(), drops: [], record } },
    );
    await expect(again).rejects.toThrow('in the pool');
    expect(await holds()).toEqual(before);
    const back = await pages.join('unl-twice');
    expect(await kept(back)).toHaveLength(1);
  });

  it('leaves one cast alone after it slipped again, and counts it as no new loss', async () => {
    const { page, id } = await teller('unl-sulk');
    const { told } = pool(page);
    const water = { area: UNLANDED.area, habitat: UNLANDED.pool, told };
    const fish = { fishId: RARE, rarity: 'rare' };
    inside(page).unlanded.lost(page.seat, { fish, water, how: 'slipped' });
    expect(pool(page)).toEqual({});
    expect(pool(page).told?.id).toBe(id);
    expect(page.last<Lost>(ROOM.unlanded, 'lost')?.fish).toHaveLength(1);
  });
});

describe('a great one in open water', () => {
  const waters = (page: Page, more: object = {}): Pool => {
    const [habitat] = CONTENT.secrets[EPIC]?.habitats ?? [];
    return inside(page).unlanded.water(page.seat, { area: 'lanternquay', habitat, ...more });
  };
  /** Casts until it bites, and how many it took. */
  const until30 = (page: Page): { casts: number; told: Pool['told'] } => {
    for (let casts = 1; casts <= 30; casts++) {
      const { told } = waters(page);
      if (told) return { casts, told };
    }
    return { casts: 31, told: undefined };
  };

  it('comes back to where it was lost within thirty casts, and is landed once', async () => {
    const page = await pages.join('back-land');
    await lose(page, EPIC);
    await until(() => page.count(ROOM.unlanded, 'about') === 1, 'word of it');
    expect(waters(page, { area: 'coral-steps' })).toEqual({});
    const { casts, told } = until30(page);
    expect(casts).toBeGreaterThanOrEqual(UNLANDED.back.casts[0]);
    expect(casts).toBeLessThanOrEqual(UNLANDED.back.casts[1]);
    const [row] = await rows(page);
    expect(told).toMatchObject({ id: row?.id, fishId: EPIC, grams: row?.grams });
    expect(told?.said).toBeUndefined();
    // Not beside a great fish of a hunt, nor in place of one that was seen to turn.
    expect(waters(page, { hunt: {} })).toEqual({});
    expect(waters(page, { seen: 'long' })).toEqual({});
    // It is still due for whoever pulled in too soon, also after coming back.
    await page.leave();
    const again = await pages.join('back-land');
    const due = waters(again).told;
    if (!due) throw new Error('It did not come back');
    land(again, due);
    expect(waters(again)).toEqual({});
    await until(() => again.last<Lost>(ROOM.unlanded, 'lost')?.fish.length === 0, 'an empty list');
    await again.leave();
    const last = await pages.join('back-land');
    expect(await rows(last)).toHaveLength(0);
    expect(await kept(last)).toHaveLength(1);
    expect(until30(last).told).toBeUndefined();
  });

  it('has one second chance, and then only the Unlanded have it', async () => {
    const page = await pages.join('back-slips');
    await lose(page, EPIC);
    const { told } = until30(page);
    const fish = { fishId: EPIC, grams: told?.grams, size: told?.size, rarity: 'epic' };
    const [habitat] = CONTENT.secrets[EPIC]?.habitats ?? [];
    const water = { area: 'lanternquay', habitat, told };
    inside(page).unlanded.lost(page.seat, { fish, water, how: 'slipped' });
    expect(until30(page).told).toBeUndefined();
    expect(await rows(page)).toHaveLength(1);
    sit(page);
    expect(await tell(page, told?.id ?? '')).toMatchObject({ type: 'told' });
    expect(pool(page).told).toMatchObject({ fishId: EPIC });
  });

  it('does not come back once it was told, nor if it was only a Rare one', async () => {
    const { page } = await teller('back-told', EPIC);
    expect(until30(page).told).toBeUndefined();
    const rare = await pages.join('back-rare');
    await lose(rare, RARE);
    expect(rare.count(ROOM.unlanded, 'about')).toBe(0);
  });

  it('also comes back if it got away before any did', async () => {
    const page = await pages.join('back-old');
    await lose(page, EPIC);
    const { playerId } = page;
    await page.leave();
    await pages.database.db
      .delete(quests)
      .where(and(eq(quests.playerId, playerId), eq(quests.questId, 'returning')));
    expect(until30(await pages.join('back-old')).told).toMatchObject({ fishId: EPIC });
  });
});
