import { GUILDS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type CaughtFish,
  type GuildLine,
  type GuildMessage,
  type GuildRequest,
  goalOf,
  goalPart,
  guildNameKey,
  monthOf,
  ROOM,
  weekAt,
  weekOf,
  xpToReach,
} from '@fishly/shared';
import { and, eq, sql } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { foundGuild, joinGuild, setRank } from '../db/guilds.ts';
import { guildMembers, guildScores, guilds, guildWeeks, players, reports } from '../db/schema.ts';
import type { BossOutcome } from './Boss.ts';
import type { Guilds } from './Guilds.ts';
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
});

type View = Extract<GuildMessage, { type: 'guild' }>;
const view = (page: Page) => page.last<View>(ROOM.guild, 'guild');
const guild = (page: Page) => view(page)?.guild;
const ask = (page: Page, request: GuildRequest, ...types: string[]) =>
  page.ask<{ type: string; problem?: string }>(
    ROOM.guild,
    request,
    ...(types.length ? types : ['done', 'refused']),
  );
const lines = (page: Page): GuildLine[] =>
  (page.heard[ROOM.guild] ?? [])
    .filter(({ type }) => type === 'line')
    .map(({ line }) => line as GuildLine);
const tagOf = (page: Page) => page.server.state.players.get(page.id)?.tag;

const clerk = CONTENT.townsfolk.people.find(({ id }) => id === GUILDS.clerk);
const atClerk = (page: Page) => page.stand((clerk?.x ?? 0) + 1, clerk?.z ?? 0);
const LEVEL = {
  found: xpToReach(GUILDS.found.level, CONTENT.levels),
  join: xpToReach(GUILDS.joinLevel, CONTENT.levels),
};

let made = 0;
const letters = (n: number) => String.fromCharCode(65 + Math.floor(n / 26), 65 + (n % 26));

interface Seated {
  guildId: string;
  tag: string;
  pages: Page[];
}

/** A guild of so many pages, its founder first, in one sea or each in one of their own. */
async function seated(count: number, apart = false): Promise<Seated> {
  const n = ++made;
  const tag = `Q${letters(n)}`;
  const name = `Reed ${letters(n)}`;
  const { db } = game.database;
  const ids: string[] = [];
  for (let i = 0; i < count; i++) {
    ids.push(await game.player(`guild-${n}-${i}`, `Reed${n}x${i}`, { xp: LEVEL.found }));
  }
  const [founder = '', ...others] = ids;
  await game.store.changeCoins(founder, GUILDS.found.coins + 100_000, 'test');
  const words = { name, nameKey: guildNameKey(name), tag, crest: 'round/fish/3/8', words: [] };
  const guildId = await foundGuild(db, founder, { ...words, joining: 'open' }, GUILDS);
  for (const id of others) await joinGuild(db, id, guildId, GUILDS);
  if (apart) islandSettings.strangers = 1;
  const pages: Page[] = [];
  for (let i = 0; i < count; i++) pages.push(await game.join(`guild-${n}-${i}`));
  open.push(...pages);
  await until(() => pages.every((page) => guild(page)?.members === count), 'the guild');
  return { guildId, tag, pages };
}

/** As though every member had joined a month ago. */
const longAgo = (guildId: string) =>
  game.database.db
    .update(guildMembers)
    .set({ joinedAt: sql`now() - interval '30 days'` })
    .where(eq(guildMembers.guildId, guildId));

describe('founding and joining', () => {
  const request: GuildRequest = {
    type: 'found',
    name: 'Lantern Row',
    tag: 'LROW',
    crest: 'shield/crab/3/1',
    words: ['relaxed'],
    joining: 'request',
  };

  it('is done with the clerk, for coins, and shows the tag to everybody', async () => {
    await game.player('founder-aa', 'FounderA', { xp: LEVEL.found });
    const page = await game.join('founder-aa');
    open.push(page);
    atClerk(page);
    expect((await ask(page, request)).problem).toBe('coins');
    await page.leave();
    await game.store.changeCoins(await game.player('founder-aa'), 60_000, 'test');
    const rich = await game.join('founder-aa');
    open.push(rich);
    expect((await ask(rich, request)).problem).toBe('away');
    atClerk(rich);
    expect((await ask(rich, { ...request, name: 'A' })).problem).toBe('name');
    expect((await ask(rich, { ...request, tag: 'KKK' })).problem).toBe('rude');
    expect((await ask(rich, { ...request, name: 'Fu ck Row' })).problem).toBe('rude');
    expect((await ask(rich, { ...request, name: 'Fishly Staff' })).problem).toBe('rude');
    expect((await ask(rich, { ...request, crest: 'shield/crab/3/3' })).problem).toBe('unknown');
    expect(rich.seat.bag.coins).toBe(60_000);
    expect((await ask(rich, request)).type).toBe('done');
    expect(rich.seat.bag.coins).toBe(10_000);
    expect(tagOf(rich)).toBe('LROW');
    expect(guild(rich)).toMatchObject({ name: 'Lantern Row', rank: 'founder', members: 1 });
    expect((await ask(rich, request)).problem).toBe('member');
  });

  it('gives the coins back where the name is in use', async () => {
    const { tag } = await seated(1);
    await game.player('founder-bb', 'FounderB', { xp: LEVEL.found });
    await game.store.changeCoins(await game.player('founder-bb'), 60_000, 'test');
    const page = await game.join('founder-bb');
    open.push(page);
    atClerk(page);
    expect((await ask(page, { ...request, name: 'Another Name', tag })).problem).toBe('taken');
    expect(page.seat.bag.coins).toBe(60_000);
    // The page plays on.
    expect(page.closed).toBeUndefined();
  });

  it('lets an officer answer an ask, and the player hears of it in another sea', async () => {
    const { guildId, pages } = await seated(1, true);
    const [founder] = pages as [Page];
    await game.database.db.update(guilds).set({ joining: 'request' }).where(eq(guilds.id, guildId));
    await game.player('asker-page', 'Asker', { xp: LEVEL.join });
    const asker = await game.join('asker-page');
    open.push(asker);
    expect(asker.room.roomId).not.toBe(founder.room.roomId);
    expect((await ask(asker, { type: 'ask', guildId })).type).toBe('done');
    expect(view(asker)?.asked).toHaveLength(1);
    await until(() => guild(founder)?.asks.length === 1, 'the ask');
    const [waiting] = guild(founder)?.asks ?? [];
    expect(waiting).toMatchObject({ name: 'Asker', kind: 'request' });
    await ask(founder, { type: 'answer', id: waiting?.id ?? '', yes: true });
    await until(() => guild(asker)?.members === 2, 'them to be in');
    expect(tagOf(asker)).toBe(tagOf(founder));
  });

  it('answers an invitation the same whoever it was for', async () => {
    const { pages } = await seated(1);
    const [founder] = pages as [Page];
    await game.player('invited-page', 'Invited', { xp: LEVEL.join });
    await game.player('too-new-page', 'TooNew');
    const invited = await game.join('invited-page');
    open.push(invited);
    for (const name of ['Invited', 'TooNew', 'NobodyAtAll']) {
      expect((await ask(founder, { type: 'inviteName', name })).type).toBe('done');
    }
    await until(() => view(invited)?.invites.length === 1, 'the invitation');
    const [invite] = view(invited)?.invites ?? [];
    await ask(invited, { type: 'answer', id: invite?.id ?? '', yes: true });
    await until(() => guild(invited)?.members === 2);
  });
});

describe('leaving and being put out', () => {
  it('takes the tag off, and says to whom it happened, not who did it', async () => {
    const { pages, guildId } = await seated(3, true);
    const [founder, officer, member] = pages as [Page, Page, Page];
    await setRank(game.database.db, founder.playerId, guildId, officer.playerId, 'officer', GUILDS);
    for (const page of pages) await ask(page, { type: 'look' }, 'guild');
    await until(() => guild(officer)?.rank === 'officer');
    const refOf = (page: Page, rank: string) =>
      guild(page)?.roll.find((one) => one.rank === rank && !one.mine)?.ref ?? '';
    expect((await ask(member, { type: 'remove', ref: refOf(member, 'officer') })).problem).toBe(
      'rank',
    );
    expect((await ask(officer, { type: 'remove', ref: refOf(officer, 'founder') })).problem).toBe(
      'rank',
    );
    officer.room.send(ROOM.guild, { type: 'remove', ref: refOf(officer, 'member') });
    await until(() => member.count(ROOM.guild, 'putOut') === 1, 'the word of it');
    await until(() => view(member)?.guild === null);
    expect(tagOf(member)).toBe('');
    await until(() => guild(founder)?.members === 2);
    const news = JSON.stringify(guild(founder)?.news);
    expect(news).toContain('left');
    expect(news).not.toContain(officer.playerId);
    // What they say now reaches nobody.
    expect((await ask(member, { type: 'say', text: 'hello?' }, 'refused')).problem).toBe('member');
  });
});

describe('guild chat', () => {
  it('reaches members in every sea, but nobody blocked either way, and nobody outside', async () => {
    const { pages } = await seated(3, true);
    const [a, b, c] = pages as [Page, Page, Page];
    await game.player('outside-page', 'Outside', { xp: LEVEL.join });
    const outside = await game.join('outside-page');
    open.push(outside);
    await game.store.block(a.playerId, c.playerId, crypto.randomUUID());
    const { accountId = '' } = c.seat;
    a.seat.blocks.push({ id: 'x', accountId, playerIds: [c.playerId], name: 'c' });
    a.room.send(ROOM.guild, { type: 'say', text: 'Anybody at the well?' });
    await until(() => lines(b).length === 1 && lines(a).length === 1, 'the line');
    expect(lines(a)[0]).toMatchObject({ text: 'Anybody at the well?', mine: true });
    expect(lines(b)[0]?.mine).toBeUndefined();
    c.room.send(ROOM.guild, { type: 'say', text: 'I am here' });
    await until(() => lines(b).length === 2);
    expect(lines(a)).toHaveLength(1);
    expect(lines(c)).toHaveLength(1);
    expect(lines(outside)).toHaveLength(0);
    // The filter and the limits are those of open chat.
    const link = await ask(b, { type: 'say', text: 'see www.example.com now' }, 'unsaid');
    expect(link.problem).toBe('link');
    for (const text of ['one', 'two', 'three', 'four'])
      b.room.send(ROOM.guild, { type: 'say', text });
    expect((await ask(b, { type: 'say', text: 'five' }, 'unsaid')).problem).toBe('fast');
  });

  it('saves a report with the lines round it, from another sea', async () => {
    const { pages, guildId } = await seated(2, true);
    const [a, b] = pages as [Page, Page];
    for (const text of ['first of them', 'second of them']) {
      a.room.send(ROOM.guild, { type: 'say', text });
    }
    await until(() => lines(b).length === 2);
    const lineId = lines(b)[1]?.id ?? 0;
    expect((await ask(b, { type: 'reportLine', lineId, reason: 'rude' })).type).toBe('done');
    const [report] = await game.database.db
      .select()
      .from(reports)
      .where(eq(reports.reporterId, b.playerId));
    expect(report).toMatchObject({
      reportedId: a.playerId,
      said: 'second of them',
      about: { guildId },
    });
    expect(JSON.stringify(report?.context)).toContain('first of them');
  });
});

describe('the month', () => {
  it('brings points for a great catch, told after the reveal, and counts it for the goal', async () => {
    const { pages } = await seated(2);
    const [a, b] = pages as [Page, Page];
    const before = weekOf(Date.now());
    a.land({ fishId: 'moonbell-opah', grams: 80_000, shiny: true, size: 'giant', coat: 'glass' });
    await a.seat.landing;
    expect(a.count(ROOM.guild, 'points')).toBe(0);
    const { show } = a.server as unknown as { show: (id: string, sight: object) => void };
    show.call(a.server, a.id, {
      type: 'landed',
      fish: { fishId: 'moonbell-opah', grams: 80_000, size: 'giant', shiny: true, coat: 'glass' },
    });
    await until(() => a.count(ROOM.guild, 'points') === 1, 'the points');
    const { points } = a.last<{ points: number }>(ROOM.guild, 'points') ?? { points: 0 };
    expect(points).toBeGreaterThanOrEqual(GUILDS.points.fish.epic ?? 0);
    // Special enough for the guild to read of it.
    await until(() => guild(b)?.news.some(({ kind }) => kind === 'fish') ?? false, 'the news');
    expect(guild(b)?.rating).toBe(points);
    await ask(a, { type: 'look' }, 'guild');
    expect(guild(a)?.mine.points).toBe(points);
    if (weekOf(Date.now()) === before && goalOf(before, GUILDS).counts.of !== 'time') {
      expect(guild(a)?.goal.mine).toBe(1);
    }
    // Neither who anybody is in the database, nor how rare the fish was.
    const heard = JSON.stringify(b.heard);
    for (const id of [a.playerId, b.playerId]) expect(heard).not.toContain(id);
    const [scored] = await game.database.db
      .select()
      .from(guildScores)
      .where(eq(guildScores.playerId, a.playerId));
    expect(scored?.rarest).toBeGreaterThan(3000);
    for (const page of [a, b]) {
      expect(JSON.stringify(page.heard)).not.toContain(String(scored?.rarest));
    }
  });

  /** The points a player brought in the month under way. */
  const broughtBy = async (page: Page): Promise<number> => {
    await page.seat.saving;
    const [row] = await game.database.db
      .select({ points: guildScores.points })
      .from(guildScores)
      .where(eq(guildScores.playerId, page.playerId));
    return row?.points ?? 0;
  };

  it('counts a second fish off the same line, and none out of a trap or a net', async () => {
    const { pages } = await seated(1);
    const [page] = pages as [Page];
    const second: CaughtFish = { ...SPRAT, fishId: 'moonbell-opah', grams: 70_000 };
    page.land({ second } as Partial<CaughtFish>);
    await page.seat.landing;
    const epic = await broughtBy(page);
    expect(epic).toBeGreaterThanOrEqual(GUILDS.points.fish.epic ?? 0);
    const row = async () =>
      (
        await game.database.db
          .select()
          .from(guildScores)
          .where(eq(guildScores.playerId, page.playerId))
      )[0];
    expect(await row()).toMatchObject({ catches: 2, heaviest: 70_000 });
    const heavier = { fish: { ...second, grams: 90_000 }, itemId: crypto.randomUUID() };
    await game.store.haul(page.playerId, [heavier]);
    expect(await row()).toMatchObject({ points: epic, catches: 2, heaviest: 70_000 });
  });

  it('brings points for a beaten boss with what pays the player, and once', async () => {
    const { pages } = await seated(1);
    const [page] = pages as [Page];
    const [boss] = islandSettings.content.bosses;
    if (!boss) throw new Error('no boss');
    const server = page.server as unknown as {
      payForBoss: (id: string, outcome: BossOutcome) => void;
    };
    const prize = { coins: 10, xp: 5, shards: 1, coated: 0 };
    const fight = crypto.randomUUID();
    const outcome = { boss, fight, helped: true, prize, hits: 1, seconds: 60, fighters: 1 };
    server.payForBoss(page.id, { ...outcome, fight: crypto.randomUUID(), won: false });
    expect(await broughtBy(page)).toBe(0);
    server.payForBoss(page.id, { ...outcome, won: true });
    await until(() => page.count(ROOM.guild, 'points') === 1, 'the points');
    expect(await broughtBy(page)).toBe(GUILDS.points.boss);
    // The same fight again is refused whole, with its points.
    server.payForBoss(page.id, { ...outcome, won: true });
    await page.seat.saving;
    expect(await broughtBy(page)).toBe(GUILDS.points.boss);
  });

  it('brings points for a finished job of the week, which can be what the guild works at', async () => {
    const n = made + 1;
    const playerId = await game.player(`guild-${n}-0`, `Reed${n}x0`, { xp: LEVEL.found });
    const kinds = ['draw', 'traps', 'nets', 'visit', 'chest', 'crates', 'shoal', 'bring', 'make'];
    const tasks = kinds.map((kindId) => ({ kindId, about: null, goal: 1, coins: 10, xp: 1 }));
    await game.store.dealWeek(playerId, weekAt(Date.now()).week, tasks);
    const { pages, guildId } = await seated(1);
    const [page] = pages as [Page];
    const server = page.server as unknown as {
      weekly: (seat: unknown, event: object) => void;
      guilds: Guilds;
    };
    server.weekly(page.seat, { on: 'drawn' });
    await until(() => page.count(ROOM.guild, 'points') === 1, 'the points');
    expect(await broughtBy(page)).toBe(GUILDS.points.task);
    server.weekly(page.seat, { on: 'drawn' });
    expect(await broughtBy(page)).toBe(GUILDS.points.task);

    // In a week whose goal is the jobs themselves, they count for that as well.
    let then = Date.now();
    while (goalOf(weekOf(then), GUILDS).id !== 'shared-work') then += 7 * 86_400_000;
    const clock = vi.spyOn(Date, 'now').mockReturnValue(then);
    const more = server.guilds.worked(page.seat, 'task', 2);
    clock.mockRestore();
    await game.database.db.transaction(async (tx) => more?.(tx, page.playerId));
    const [week] = await game.database.db
      .select()
      .from(guildWeeks)
      .where(and(eq(guildWeeks.guildId, guildId), eq(guildWeeks.week, weekOf(then))));
    expect(week).toMatchObject({ goalId: 'shared-work', done: 2 });
  });

  it('gives a relic for a good month into the pouch, once', async () => {
    const { pages, guildId } = await seated(1);
    const [page] = pages as [Page];
    const month = monthOf(Date.now());
    await longAgo(guildId);
    await game.database.db
      .insert(guildScores)
      .values({ guildId, playerId: page.playerId, month, points: 12_000 });
    const gift: GuildRequest = { type: 'gift', giftId: 'first-relic', month };
    expect((await ask(page, gift)).type).toBe('done');
    expect((await ask(page, gift)).problem).toBe('owned');
    expect(page.seat.bag.pouch.count('clay-relic')).toBe(1);
    expect((await game.store.load(page.playerId)).stock['clay-relic']?.count).toBe(1);
  });

  it('sells gear only to who has been there a while, and pays each gift once', async () => {
    const { pages, guildId } = await seated(1);
    const [page] = pages as [Page];
    const month = monthOf(Date.now());
    const { db } = game.database;
    await db.update(guilds).set({ best: 20_000 }).where(eq(guilds.id, guildId));
    await db.insert(guildScores).values({ guildId, playerId: page.playerId, month, points: 4_000 });
    const buy: GuildRequest = { type: 'buy', gearId: 'pennant-float' };
    expect((await ask(page, buy)).problem).toBe('away');
    atClerk(page);
    expect((await ask(page, buy)).problem).toBe('days');
    expect(page.seat.bag.coins).toBe(100_000);
    expect((await ask(page, { type: 'gift', giftId: 'crabs', month })).problem).toBe('days');
    await longAgo(guildId);
    expect((await ask(page, buy)).type).toBe('done');
    expect(page.seat.bag.coins).toBe(97_500);
    expect(page.seat.bag.hasBobber('pennant-float')).toBe(true);
    expect((await ask(page, buy)).problem).toBe('owned');
    expect(page.seat.bag.owns('manyhands-rod')).toBe(false);
    expect((await ask(page, { type: 'buy', gearId: 'manyhands-rod' })).type).toBe('done');
    expect(page.seat.bag.owns('manyhands-rod')).toBe(true);
    expect((await ask(page, { type: 'gift', giftId: 'crabs', month })).type).toBe('done');
    expect(page.seat.bag.baitCount('peeler-crab')).toBe(20);
    expect((await ask(page, { type: 'gift', giftId: 'crabs', month })).problem).toBe('owned');
    expect((await ask(page, { type: 'gift', giftId: 'minnows', month })).problem).toBe('rating');
    expect((await ask(page, { type: 'gift', giftId: 'roe', month: '2020-01' })).problem).toBe(
      'unknown',
    );
    const saved = await game.store.load(page.playerId);
    expect(saved.coins).toBe(page.seat.bag.coins);
    expect(saved.baits['peeler-crab']).toBe(20);
  });

  it('pays the prize of a reached goal once, to who did their part', async () => {
    const { pages, guildId } = await seated(2);
    const [a, b] = pages as [Page, Page];
    const { db } = game.database;
    const week = weekOf(Date.now());
    const goal = goalOf(week, GUILDS);
    await db
      .insert(guildWeeks)
      .values({ guildId, week, goalId: goal.id, target: 5, done: 5, reachedAt: new Date() });
    await db.execute(sql`insert into guild_parts (guild_id, week, player_id, count)
      values (${guildId}, ${week}, ${a.playerId}, ${goalPart(goal, GUILDS)})`);
    await ask(a, { type: 'look' }, 'guild');
    await until(() => guild(a)?.prizes === 1, 'a prize');
    expect((await ask(b, { type: 'prize' })).problem).toBe('points');
    const [first, second] = await Promise.all([
      ask(a, { type: 'prize' }),
      (async () => {
        a.room.send(ROOM.guild, { type: 'prize' });
        await until(() => a.count(ROOM.guild, 'refused') === 1, 'the second no');
        return a.last<{ problem: string }>(ROOM.guild, 'refused');
      })(),
    ]);
    expect(first.type).toBe('done');
    expect(second?.problem).toBe('points');
    expect(a.seat.bag.baitCount(GUILDS.goal.bait.id)).toBe(GUILDS.goal.bait.count);
    const [player] = await db.select().from(players).where(eq(players.id, a.playerId));
    expect(player?.guildPoints).toBe(GUILDS.points.goal);
  });

  it('takes coins toward the next size only once the rating is there, and never too many', async () => {
    const { pages, guildId } = await seated(1);
    const [page] = pages as [Page];
    expect((await ask(page, { type: 'pay', coins: 5_000 })).problem).toBe('rating');
    expect(page.seat.bag.coins).toBe(100_000);
    const { db } = game.database;
    await db.update(guilds).set({ best: 5_000, purse: 90_000 }).where(eq(guilds.id, guildId));
    expect((await ask(page, { type: 'pay', coins: 50_000 })).type).toBe('done');
    expect(page.seat.bag.coins).toBe(90_000);
    await until(() => guild(page)?.places === 20, 'more places');
    expect(guild(page)?.purse).toBe(0);
  });
});
