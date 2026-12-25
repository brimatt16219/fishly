import { matchMaker } from '@colyseus/core';
import { Client } from '@colyseus/sdk';
import { LOOKS, QUESTS } from '@fishly/content';
import { type QuestEvent, ROOM_NAME } from '@fishly/shared';
import { expect, it } from 'vitest';
import { openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { startGameServer } from '../gameServer.ts';

/** A database that is slow to answer, as one far away can be. */
class SlowStore extends PlayerStore {
  override async setQuest(...change: Parameters<PlayerStore['setQuest']>): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await super.setQuest(...change);
  }
}

// A new version stops the old server, which closes every page before its room.
it('writes what players have just been paid before the server closes', async () => {
  const database = await openDatabase();
  const store = new SlowStore(database.db);
  const server = await startGameServer({ port: 0, devTools: true, store });
  const player = await store.devPlayer('shutdown-key', 'driftwood-rod');
  const quest = QUESTS.find(({ id }) => id === 'the-shy-pond');
  if (!quest) throw new Error('No such quest');
  const step = quest.steps.length - 1;
  await store.setQuest(player.id, { quest: quest.id, step, count: 0, found: [], done: false });
  const room = await new Client(`http://127.0.0.1:${server.port}`).joinOrCreate(ROOM_NAME, {
    look: LOOKS.starting,
    devKey: 'shutdown-key',
  });
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    seats: Map<string, unknown>;
    quest(seat: unknown, event: QuestEvent, only: string): void;
  };
  inside.quest(inside.seats.get(room.sessionId), { type: 'told', person: quest.giver }, quest.id);
  await server.close();
  const saved = await store.load(player.id);
  const quests = saved.quests.filter((one) => QUESTS.some(({ id }) => id === one.quest));
  expect(quests).toMatchObject([{ quest: quest.id, done: true }]);
  expect(saved.coins).toBe(quest.prize.coins);
  expect(saved.bobbers).toEqual(['folded-fish']);
  await database.close();
}, 30_000);
