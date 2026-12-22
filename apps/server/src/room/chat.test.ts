import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS } from '@fishly/content';
import { type ChatLine, type ChatMessage, ROOM, ROOM_NAME, type Shown } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { reports } from '../db/schema.ts';
import type { Sight } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';

/** Chat through real room connections, with blocks and reports saved in a database in memory. */
let database: OpenDatabase;
let store: PlayerStore;
let server: GameServer;
let endpoint: string;
const joined: Room[] = [];

beforeAll(async () => {
  database = await openDatabase();
  store = new PlayerStore(database.db);
  server = await startGameServer({ port: 0, devTools: true, store });
  endpoint = `http://127.0.0.1:${server.port}`;
}, 30_000);
afterAll(async () => {
  for (const room of joined) if (room.connection.isOpen) await room.leave();
  await server.close();
  await database.close();
});

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function until(test: () => boolean, ms = 5000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error('Timed out');
    await pause(10);
  }
}

/** Joins as the stand-in under a key, keeping every chat message. */
async function join(devKey: string) {
  const room = await new Client(endpoint).joinOrCreate(ROOM_NAME, { look: LOOKS.starting, devKey });
  joined.push(room);
  const heard: ChatMessage[] = [];
  room.onMessage(ROOM.chat, (message: ChatMessage) => heard.push(message));
  await until(() => heard.some((message) => message.type === 'blocked'));
  const lines = (): ChatLine[] =>
    heard.flatMap((message) => (message.type === 'line' ? [message.line] : []));
  const last = (): ChatMessage | undefined => heard[heard.length - 1];
  /** Sends a request and waits for the next message back. */
  const ask = async (request: unknown): Promise<ChatMessage | undefined> => {
    const from = heard.length;
    room.send(ROOM.chat, request);
    await until(() => heard.length > from);
    return heard[from];
  };
  return { room, heard, lines, last, ask, id: room.sessionId };
}

describe('chat in the room', () => {
  it('sends each line, filtered, to everyone; stops links for the sender alone', async () => {
    const wren = await join('chat-wren');
    const ash = await join('chat-ash');
    const said = await wren.ask({ type: 'say', text: '  nice   shit ' });
    expect(said).toEqual({
      type: 'line',
      line: { id: expect.any(Number), from: wren.id, name: expect.any(String), text: 'nice ####' },
    });
    await until(() => ash.lines().length === 1);
    expect(ash.lines()[0]).toEqual(said?.type === 'line' ? said.line : undefined);

    expect(await wren.ask({ type: 'say', text: 'go to example.com' })).toEqual({
      type: 'refused',
      problem: 'link',
    });
    await pause(150);
    expect(ash.lines()).toHaveLength(1);
    await wren.room.leave();
    await ash.room.leave();
  });

  it('keeps blocked players apart both ways, saves the block, and undoes it', async () => {
    const wren = await join('block-wren');
    const ash = await join('block-ash');
    const fern = await join('block-fern');

    const answer = await wren.ask({ type: 'block', playerId: ash.id });
    expect(answer).toEqual({
      type: 'blocked',
      list: [{ id: expect.stringMatching(/^[0-9a-f-]{36}$/), name: expect.any(String) }],
    });
    const blockId = answer?.type === 'blocked' ? answer.list[0]?.id : '';

    await ash.ask({ type: 'say', text: 'can anyone hear me' });
    await wren.ask({ type: 'say', text: 'only fern hears this' });
    await until(() => fern.lines().length === 2);
    await pause(150);
    expect(wren.lines().map((line) => line.text)).toEqual(['only fern hears this']);
    expect(ash.lines().map((line) => line.text)).toEqual(['can anyone hear me']);

    // A rare catch is seen by all, but is news only to those not blocked either way.
    const seen = new Map<string, Shown[]>();
    for (const page of [wren, fern]) {
      page.room.onMessage(ROOM.shown, (shown: Shown) =>
        seen.set(page.id, [...(seen.get(page.id) ?? []), shown]),
      );
    }
    const local = matchMaker.getLocalRoomById(ash.room.roomId) as unknown as {
      show(id: string, sight: Sight): void;
    };
    const fish = { fishId: 'dock-sprat', grams: 43, size: 'normal', shiny: true } as Extract<
      Sight,
      { type: 'landed' }
    >['fish'];
    local.show(ash.id, { type: 'landed', fish });
    await until(() => seen.size === 2);
    expect(seen.get(fern.id)).toMatchObject([{ shiny: true, news: true }]);
    expect(seen.get(wren.id)).toMatchObject([{ shiny: true }]);
    expect(seen.get(wren.id)?.[0]).not.toHaveProperty('news');

    // Kept for next time.
    await wren.room.leave();
    await pause(150);
    const back = await join('block-wren');
    expect(back.last()).toEqual({
      type: 'blocked',
      list: [{ id: blockId, name: expect.any(String) }],
    });

    expect(await back.ask({ type: 'unblock', blockId })).toEqual({ type: 'blocked', list: [] });
    await ash.ask({ type: 'say', text: 'and now?' });
    await until(() => back.lines().some((line) => line.text === 'and now?'));
    for (const page of [back, ash, fern]) await page.room.leave();
  });

  it('refuses blocking oneself or someone gone', async () => {
    const wren = await join('self-wren');
    expect(await wren.ask({ type: 'block', playerId: wren.id })).toEqual({
      type: 'refused',
      problem: 'self',
    });
    expect(await wren.ask({ type: 'block', playerId: 'nobody-here' })).toEqual({
      type: 'refused',
      problem: 'gone',
    });
    await wren.room.leave();
  });

  it('saves a report with the message as typed and the lines around it, once', async () => {
    const wren = await join('report-wren');
    const ash = await join('report-ash');
    await ash.ask({ type: 'say', text: 'hi all' });
    const rude = await wren.ask({ type: 'say', text: 'you are shit' });
    await ash.ask({ type: 'say', text: 'that was rude' });
    const lineId = rude?.type === 'line' ? rude.line.id : 0;

    expect(await ash.ask({ type: 'report', lineId, reason: 'rude' })).toEqual({ type: 'reported' });
    expect(await ash.ask({ type: 'report', lineId, reason: 'rude' })).toEqual({
      type: 'refused',
      problem: 'reported',
    });
    expect(await wren.ask({ type: 'report', lineId, reason: 'spam' })).toEqual({
      type: 'refused',
      problem: 'self',
    });

    const wrenId = (await store.devPlayer('report-wren', 'driftwood-rod')).id;
    const ashId = (await store.devPlayer('report-ash', 'driftwood-rod')).id;
    let saved: (typeof reports.$inferSelect)[] = [];
    const end = Date.now() + 5000;
    while (saved.length === 0 && Date.now() < end) {
      saved = await database.db.select().from(reports).where(eq(reports.reportedId, wrenId));
      await pause(20);
    }
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      reporterId: ashId,
      reportedId: wrenId,
      reason: 'rude',
      said: 'you are shit',
      shown: 'you are ####',
      status: 'open',
    });
    expect(((saved[0]?.context ?? []) as { text: string }[]).map((line) => line.text)).toEqual([
      'hi all',
      'you are ####',
      'that was rude',
    ]);
    await wren.room.leave();
    await ash.room.leave();
  });

  it('ignores what is not a chat request', async () => {
    const wren = await join('junk-wren');
    const from = wren.heard.length;
    for (const junk of [null, 'hi', { type: 'say', text: '' }, { type: 'shout', text: 'hi' }]) {
      wren.room.send(ROOM.chat, junk);
    }
    await pause(200);
    expect(wren.heard.length).toBe(from);
    expect(wren.room.connection.isOpen).toBe(true);
    await wren.room.leave();
  });
});
