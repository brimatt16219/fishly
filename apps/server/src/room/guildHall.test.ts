import { AQUARIUM, GUILDS } from '@fishly/content';
import {
  type GuildRequest,
  guildNameKey,
  type HallListing,
  type HallMessage,
  type HallView,
  ROOM,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { audit } from '../db/audit.ts';
import { buyForGuild, lend } from '../db/guildHall.ts';
import { foundGuild, joinGuild, leaveGuild, setRank } from '../db/guilds.ts';
import type { SeatKey } from '../db/moving.ts';
import { items } from '../db/schema.ts';
import { type Giving, makeTrade } from '../db/trade.ts';
import { islandSettings } from './IslandRoom.ts';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';

const game = new TestPages();
beforeAll(() => game.open(), 30_000);
afterAll(() => game.close());

const { strangers } = islandSettings;
let open: Page[] = [];
afterEach(async () => {
  await Promise.all(open.map((page) => page.leave()));
  open = [];
  islandSettings.strangers = strangers;
  // Whatever a test did, nothing is where it cannot be.
  expect(await audit(game.database.db)).toEqual([]);
});

const TANK = GUILDS.sizes[0]?.tanks[0] ?? '';
const HOLDS = AQUARIUM.tanks.find(({ id }) => id === TANK)?.holds ?? 0;
let made = 0;

/** A guild with so many members, and pages of them, in one sea or each in one of their own. */
async function seated(count: number, apart = false): Promise<{ guildId: string; pages: Page[] }> {
  const n = ++made;
  const { db } = game.database;
  const ids: string[] = [];
  for (let i = 0; i < count; i++) {
    ids.push(await game.player(`hallpage-${n}-${i}`, `Hall${n}x${i}`));
  }
  const [founder = '', ...others] = ids;
  await game.store.changeCoins(founder, GUILDS.found.coins + 1_000_000, 'test');
  const tag = `H${String.fromCharCode(64 + n)}`;
  const name = `Hall ${tag}`;
  const words = { name, nameKey: guildNameKey(name), tag, crest: 'round/fish/3/8', words: [] };
  const guildId = await foundGuild(db, founder, { ...words, joining: 'open' }, GUILDS);
  for (const id of others) await joinGuild(db, id, guildId, GUILDS);
  if (apart) islandSettings.strangers = 1;
  const pages: Page[] = [];
  for (let i = 0; i < count; i++) pages.push(await game.join(`hallpage-${n}-${i}`));
  open.push(...pages);
  await until(() => pages.every((page) => page.last(ROOM.guild, 'guild') !== undefined));
  return { guildId, pages };
}

const hall = (page: Page): HallView | undefined =>
  page.last<Extract<HallMessage, { type: 'hall' }>>(ROOM.hall, 'hall')?.hall;
const ask = (page: Page, request: GuildRequest) =>
  page.ask<{ type: string; problem?: string }>(ROOM.guild, request, 'done', 'refused');
const list = async (page: Page, name?: string): Promise<HallListing[]> => {
  page.stand(AQUARIUM.doors.x, AQUARIUM.doors.z);
  const request = { type: 'halls', ...(name && { name }) };
  return (await page.ask<{ type: string; halls: HallListing[] }>(ROOM.hall, request, 'halls'))
    .halls;
};
/** Goes into the hall of a guild by the list at the doors. */
const visit = async (page: Page, name?: string) => {
  const [first] = await list(page, name);
  return page.ask<{ type: string; problem?: string }>(
    ROOM.hall,
    { type: 'visit', ref: first?.ref ?? '' },
    'hall',
    'refused',
  );
};
const landed = async (page: Page): Promise<string> => {
  const id = page.land();
  await page.seat.saving;
  return id;
};
const swimming = (page: Page) => hall(page)?.tanks.flatMap(({ fish }) => fish) ?? [];

describe("a guild's hall", () => {
  it('stands first at the doors, and shows whose each fish is, to members in two seas', async () => {
    const { pages } = await seated(2, true);
    const [a, b] = pages as [Page, Page];
    const [row] = await list(a);
    expect(row).toMatchObject({ owner: `Hall H${String.fromCharCode(64 + made)}`, fish: 0 });
    expect(row?.guild?.tag).toBeTruthy();
    for (const page of [a, b]) expect((await visit(page)).type).toBe('hall');
    expect(hall(b)?.tanks.map(({ id }) => id)).toEqual(
      AQUARIUM.tanks.map(({ id }) => id).filter((id) => GUILDS.sizes[0]?.tanks.includes(id)),
    );
    const itemId = await landed(a);
    const put: GuildRequest = { type: 'put', itemId, tankId: TANK };
    expect((await ask(a, put)).type).toBe('done');
    expect(a.seat.bag.fishOf(itemId)).toBeUndefined();
    await until(() => swimming(b).length === 1, 'the fish in the other sea');
    await until(() => swimming(a).length === 1);
    expect(swimming(b)[0]?.lent).toEqual({ owner: `Hall${made}x0` });
    expect(swimming(a)[0]?.lent).toEqual({ owner: `Hall${made}x0`, own: true });
    expect(hall(a)?.guild).toMatchObject({ may: 'arrange', kept: 1, each: GUILDS.fishEach });
    expect(hall(b)?.guild?.may).toBe('lend');
    expect(hall(a)?.income).toBeUndefined();
    expect(JSON.stringify(b.heard)).not.toContain(a.playerId);
    // It is in neither the bag nor their own hall when they come back.
    const saved = await game.store.load(a.playerId);
    expect(saved.fish).toEqual([]);
    expect(saved.hall.fish).toEqual([]);
    // Nobody else takes it out, and the owner at any time.
    expect((await ask(b, { type: 'giveBack', itemId })).problem).toBe('rank');
    expect((await ask(a, { type: 'giveBack', itemId })).type).toBe('done');
    await until(() => a.seat.bag.fishOf(itemId) !== undefined, 'the fish in the bag');
    await until(() => swimming(b).length === 0);
  });

  it('sends a fish back to a player elsewhere, and all of theirs when they are put out', async () => {
    const { guildId, pages } = await seated(2, true);
    const [founder, member] = pages as [Page, Page];
    const fish: string[] = [];
    for (let i = 0; i < GUILDS.fishEach + 1; i++) fish.push(await landed(member));
    expect((await ask(member, { type: 'put', itemId: fish[0] ?? '', tankId: TANK })).problem).toBe(
      'member',
    );
    await visit(member);
    for (const [i, itemId] of fish.entries()) {
      const answer = await ask(member, { type: 'put', itemId, tankId: TANK });
      expect(answer.problem).toBe(i < GUILDS.fishEach ? undefined : 'each');
    }
    // The one too many is in the bag still.
    expect(member.seat.bag.fishOf(fish.at(-1) ?? '')).toBeDefined();
    await visit(founder);
    expect((await ask(founder, { type: 'giveBack', itemId: fish[0] ?? '' })).type).toBe('done');
    await until(() => member.seat.bag.fishOf(fish[0] ?? '') !== undefined, 'the first back');
    await until(() => member.count(ROOM.guild, 'back') === 1, 'the word of it');
    await ask(founder, { type: 'doors', open: false });
    await until(() => swimming(founder).length === GUILDS.fishEach - 1);
    const by = { who: founder.playerId, aDay: 5, month: '2026-12' };
    const { fish: back } = await leaveGuild(game.database.db, member.playerId, guildId, by);
    const { social } = founder.server as unknown as {
      social: {
        tell(id: string, nudge: object): void;
        tellGuild(id: string, nudge: object): void;
      };
    };
    social.tell(member.playerId, { kind: 'guild' });
    social.tell(member.playerId, { kind: 'fish', ids: back });
    social.tellGuild(guildId, { kind: 'changed' });
    await until(() => fish.every((id) => member.seat.bag.fishOf(id) !== undefined), 'all of them');
    // A shut hall is no place for them any more.
    await until(() => member.seat.inside === undefined, 'them to be outside');
    const saved = await game.store.load(member.playerId);
    expect(saved.fish.map(({ id }) => id).sort()).toEqual([...fish].sort());
  });

  it('takes one of two fish for the last place, and never one that is somewhere else', async () => {
    const { guildId, pages } = await seated(2);
    const { db } = game.database;
    const [a, b] = pages.map(({ playerId }) => playerId) as [string, string];
    const give = async (playerId: string): Promise<string> => {
      const id = crypto.randomUUID();
      await game.store.recordCatch(playerId, SPRAT, id);
      return id;
    };
    const why = (run: Promise<unknown>) =>
      run.then(
        () => undefined,
        (error: { why?: string }) => error.why ?? 'refused',
      );
    const into = { tankId: TANK, holds: HOLDS + 9 };
    const [ofA, ofB] = [await give(a), await give(b)];
    const said = await Promise.all([
      why(lend(db, a, guildId, { ...into, itemId: ofA, holds: 1 }, 3)),
      why(lend(db, b, guildId, { ...into, itemId: ofB, holds: 1 }, 3)),
    ]);
    expect(said.map(String).sort()).toEqual(['full', 'undefined']);

    const keyOf = (page: Page) => {
      const { pages: known } = page.server as unknown as { pages: Map<string, { key: SeatKey }> };
      const key = known.get(page.id)?.key;
      if (!key) throw new Error('no key');
      return key;
    };
    const side = (page: Page | undefined, ids: string[]): Giving => {
      if (!page) throw new Error('no page');
      const fish = ids.map((id) => ({ id, fishId: SPRAT.fishId, grams: SPRAT.grams }));
      const told = { fish, bobbers: [], bait: {} } as unknown as Giving['told'];
      const rest = { bobbers: [], bait: {}, worth: 1, capacity: 99, most: 99, parts: {} };
      return { ...keyOf(page), fish: ids, told, ...rest };
    };
    const trade = (id: string) =>
      makeTrade(db, {
        id: crypto.randomUUID(),
        sides: [side(pages[0], [id]), side(pages[1], [])],
        keepHours: 24,
        mostBait: 999,
        mostParts: 999,
      });
    // Lent, traded and sold in the same moment: one of them.
    const ends = { lent: 0, traded: 0, sold: 0 };
    for (let i = 0; i < 4; i++) {
      const id = await give(a);
      const coins = (await game.store.load(a)).coins;
      await Promise.all([
        why(lend(db, a, guildId, { ...into, itemId: id }, 99)),
        why(game.store.sellFish(a, [id], 5)),
        why(trade(id)),
      ]);
      const [row] = await db.select().from(items).where(eq(items.id, id));
      const sold = (await game.store.load(a)).coins - coins === 5;
      expect(row === undefined).toBe(sold);
      if (!row) ends.sold++;
      else if (row.playerId === b) ends.traded++;
      else ends.lent++;
      expect(row?.guildId ?? null).toBe(row?.playerId === a ? guildId : null);
    }
    expect(ends.lent + ends.traded + ends.sold).toBe(4);
    // Each of the three can be made when nothing is in its way.
    for (const run of [
      (id: string) => lend(db, a, guildId, { ...into, itemId: id }, 99),
      (id: string) => game.store.sellFish(a, [id], 5),
      trade,
    ]) {
      const id = await give(a);
      expect(await why(run(id))).toBeUndefined();
    }
  });

  it('is arranged by officers alone, with what was bought for it, each copy in one place', async () => {
    const { guildId, pages } = await seated(3);
    const [founder, officer, member] = pages as [Page, Page, Page];
    const { db } = game.database;
    await setRank(db, founder.playerId, guildId, officer.playerId, 'officer', GUILDS);
    for (const page of pages) {
      await page.ask(ROOM.guild, { type: 'look' }, 'guild');
      await visit(page);
    }
    const plant = AQUARIUM.decor.find(({ kind, earn }) => kind === 'plant' && !earn);
    const habitat = AQUARIUM.habitats[1];
    const trophy = AQUARIUM.decor.find(({ earn }) => earn?.by === 'guild');
    if (!plant || !habitat || !trophy) throw new Error('nothing to buy');
    const place = (place: number, decorId: string | null): GuildRequest => ({
      type: 'place',
      tankId: TANK,
      kind: 'plant',
      place,
      decorId,
    });
    expect((await ask(officer, place(0, plant.id))).problem).toBe('unknown');
    expect((await ask(member, { type: 'buyDecor', kind: 'decor', id: plant.id })).problem).toBe(
      'coins',
    );
    expect((await ask(founder, { type: 'buyDecor', kind: 'decor', id: trophy.id })).problem).toBe(
      'unknown',
    );
    const before = founder.seat.bag.coins;
    expect((await ask(founder, { type: 'buyDecor', kind: 'decor', id: plant.id })).type).toBe(
      'done',
    );
    expect(before - founder.seat.bag.coins).toBe(plant.price);
    expect((await ask(member, place(0, plant.id))).problem).toBe('rank');
    // One copy, and two officers who set it out at once.
    const both = await Promise.all([
      ask(founder, place(0, plant.id)),
      ask(officer, place(1, plant.id)),
    ]);
    expect(both.map(({ problem }) => String(problem)).sort()).toEqual(['undefined', 'unknown']);
    const habit: GuildRequest = { type: 'habitat', tankId: TANK, habitatId: habitat.id };
    expect((await ask(officer, habit)).problem).toBe('unknown');
    await buyForGuild(db, founder.playerId, guildId, { ...habitat, kind: 'habitat' });
    expect((await ask(officer, habit)).type).toBe('done');
    await until(() => hall(member)?.tanks[0]?.habitat === habitat.id, 'the new water');
    const refused = await ask(founder, { type: 'buyDecor', kind: 'habitat', id: habitat.id });
    expect(refused.problem).toBe('owned');
  });

  it('is open to others until it is shut, but not to whom its founder has blocked', async () => {
    const { pages } = await seated(1);
    const [founder] = pages as [Page];
    await game.player('hallguest-1', `Guest${made}`);
    const guest = await game.join('hallguest-1');
    open.push(guest);
    const name = `Hall H${String.fromCharCode(64 + made)}`;
    expect((await visit(guest, name)).type).toBe('hall');
    expect(hall(guest)?.guild?.may).toBe('look');
    expect(hall(guest)?.habitats).toEqual([]);
    await visit(founder);
    await ask(founder, { type: 'doors', open: false });
    await until(() => guest.last<{ shut?: true }>(ROOM.hall, 'left')?.shut === true, 'the way out');
    expect(await list(guest, name)).toEqual([]);
    await ask(founder, { type: 'doors', open: true });
    await until(() => hall(founder)?.guild?.guild.open === true);
    expect((await visit(guest, name)).type).toBe('hall');
    await guest.ask(ROOM.hall, { type: 'leave' }, 'left');
    await game.store.block(founder.playerId, guest.playerId, crypto.randomUUID());
    expect((await visit(guest, name)).problem).toBe('shut');
  });
});
