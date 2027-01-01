import { type BoardsMessage, type BoardsRequest, monthOf, PRIVACY, ROOM } from '@fishly/shared';
import { sql } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { setPrivacy } from '../db/friends.ts';
import { closeMonth } from '../db/guildMonth.ts';
import { foundGuild } from '../db/guilds.ts';
import { guildScores } from '../db/schema.ts';
import { islandSettings } from './IslandRoom.ts';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';

const game = new TestPages();
beforeAll(() => game.open(), 30_000);
afterAll(() => game.close());

let open: Page[] = [];
afterEach(async () => {
  await Promise.all(open.map((page) => page.leave()));
  open = [];
});

type Board = Extract<BoardsMessage, { type: 'board' }>;
/** Asks for a board, again if it is too soon. */
async function ask(page: Page, request: BoardsRequest): Promise<Board | string> {
  for (;;) {
    const answer = await page.ask<BoardsMessage>(ROOM.boards, request, 'board', 'refused');
    if (answer.type === 'board') return answer;
    if (answer.problem !== 'wait') return answer.problem;
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
}
const rowsOf = async (page: Page, request: BoardsRequest) => {
  const answer = await ask(page, request);
  if (typeof answer === 'string') throw new Error(answer);
  return answer.rows;
};

const landed = (id: string, grams: number, fishId = SPRAT.fishId) =>
  game.store.recordCatch(id, { ...SPRAT, fishId, grams }, crypto.randomUUID());

describe('the boards', () => {
  it('name who may be named, and nobody by an id', async () => {
    const [me, quiet, apart, plain] = [
      await game.player('board-me-1', 'BoardMe'),
      await game.player('board-quiet-1', 'BoardQuiet'),
      await game.player('board-apart-1', 'BoardApart'),
      await game.player('board-plain-1', 'BoardPlain'),
    ];
    await setPrivacy(game.database.db, quiet, { ...PRIVACY, boards: false });
    await landed(quiet, 90);
    await landed(apart, 80);
    await landed(plain, 70);
    await landed(me, 60);
    await game.store.block(apart, me, crypto.randomUUID());
    const page = await game.join('board-me-1');
    open.push(page);
    const rows = await rowsOf(page, { type: 'fish', fishId: SPRAT.fishId });
    expect(rows.map(({ place, name, value, mine }) => [place, name, value, mine])).toEqual([
      [1, 'A quiet angler', 90, undefined],
      [2, 'A quiet angler', 80, undefined],
      [3, 'BoardPlain', 70, undefined],
      [4, 'BoardMe', 60, true],
    ]);
    const books = await rowsOf(page, { type: 'books' });
    expect(books.find(({ mine }) => mine)).toMatchObject({ value: 1, tiers: 0 });
    const heard = JSON.stringify(page.heard);
    for (const id of [me, quiet, apart, plain]) expect(heard).not.toContain(id);
    expect(JSON.stringify(page.heard[ROOM.boards])).not.toContain('BoardApart');
  });

  it('give nothing away of a fish the player has yet to catch', async () => {
    const other = await game.player('board-other', 'BoardOther');
    await landed(other, 60_000, 'moonbell-opah');
    const page = await game.join('board-me-1');
    open.push(page);
    expect(await ask(page, { type: 'fish', fishId: 'moonbell-opah' })).toBe('unknown');
    expect(await ask(page, { type: 'fish', fishId: 'no-such-fish' })).toBe('unknown');
  });

  it('take one question a second', async () => {
    const page = await game.join('board-me-1');
    open.push(page);
    await ask(page, { type: 'books' });
    const again = await page.ask<BoardsMessage>(ROOM.boards, { type: 'books' }, 'board', 'refused');
    expect(again).toEqual({ type: 'refused', problem: 'wait' });
  });

  it('show the rarest catch of guilds as a fish, never as a number, now or on a statue', async () => {
    const { db } = game.database;
    const rules = islandSettings.content.guilds;
    const founder = await game.player('board-guild-1', 'BoardFounder');
    await game.store.changeCoins(founder, rules.found.coins, 'test');
    const words = { name: 'Board Folk', nameKey: 'boardfolk', tag: 'BRDS', words: [] };
    const guildId = await foundGuild(
      db,
      founder,
      { ...words, crest: 'round/fish/3/8', joining: 'open' },
      rules,
    );
    const fish = { fishId: 'dreambrow', shiny: true, coat: 'glass', grams: 4_321 };
    const month = '2026-10';
    for (const one of [month, monthOf(Date.now())]) {
      await db.insert(guildScores).values({
        guildId,
        playerId: founder,
        month: one,
        points: 500,
        catches: 7,
        heaviest: 4_321,
        heaviestFish: fish,
        heaviestAt: sql`now()`,
        rarest: 98_765,
        rarestFish: fish,
        rarestAt: sql`now()`,
      });
    }
    await closeMonth(db, month, rules);
    const page = await game.join('board-guild-1');
    open.push(page);
    const server = page.server as unknown as { showStatues(): Promise<void> };
    await server.showStatues();
    await until(() => page.server.state.statues[2] !== '', 'the statues');
    for (const which of [{}, { month }]) {
      const [rarest] = await rowsOf(page, { type: 'guilds', board: 'rarest', ...which });
      expect(rarest).toEqual({
        place: 1,
        name: 'Board Folk',
        tag: 'BRDS',
        crest: 'round/fish/3/8',
        fish: { fishId: 'dreambrow', shiny: true, coat: 'glass' },
        mine: true,
      });
      const [heaviest] = await rowsOf(page, { type: 'guilds', board: 'heaviest', ...which });
      expect(heaviest).toMatchObject({ value: 4_321, fish: { fishId: 'dreambrow' } });
      const [rating] = await rowsOf(page, { type: 'guilds', board: 'rating', ...which });
      expect(rating?.value).toBe(500);
    }
    expect(await ask(page, { type: 'guilds', board: 'rating', month: '2020-01' })).toBe('unknown');
    const everything = JSON.stringify([page.heard, page.server.state.toJSON()]);
    // As a number of its own: the time of day in milliseconds may hold the same digits.
    expect(everything).not.toMatch(/(?<!\d)98765(?!\d)/);
    expect(everything).not.toContain(founder);
  }, 20_000);
});
