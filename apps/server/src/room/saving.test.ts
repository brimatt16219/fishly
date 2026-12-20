import { CloseCode, matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { type CaughtFish, DEFAULT_LOOK, ROOM, ROOM_NAME, type ServerMessage } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import type { Change } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import type { IslandRoom } from './IslandRoom.ts';

/** The room saving players, over a real connection, into a database in memory. */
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

async function until(test: () => boolean, ms = 5000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error('Timed out');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

async function join(devKey?: string) {
  const room = await new Client(endpoint).joinOrCreate(ROOM_NAME, {
    look: DEFAULT_LOOK,
    ...(devKey && { devKey }),
  });
  joined.push(room);
  const fishing: ServerMessage[] = [];
  room.onMessage(ROOM.fishing, (message: ServerMessage) => fishing.push(message));
  await until(() => fishing.length > 0);
  const welcome = fishing[0];
  if (welcome?.type !== 'welcome') throw new Error('Expected a welcome first');
  const server = matchMaker.getLocalRoomById(room.roomId) as IslandRoom;
  const name = (): string =>
    (room.state as { players: Map<string, { name: string }> }).players.get(room.sessionId)?.name ??
    '';
  return { room, welcome, server, name };
}

/** Hands the room a change as the player's FishingHost gives one, as a landed fish would. */
function change(server: IslandRoom, sessionId: string, made: Change): void {
  (server as unknown as { save(id: string, change: Change): void }).save(sessionId, made);
}

const sprat: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 55,
  size: 'normal',
  value: 2,
  xp: 5,
  clean: true,
  isNew: true,
};

describe('a saved player in the room', () => {
  it('comes back with their name, catches, XP and rod after leaving', async () => {
    const first = await join('saving-test-key');
    expect(first.welcome.standing).toMatchObject({ level: 1, species: 0 });
    const name = first.name();
    change(first.server, first.room.sessionId, { type: 'catch', fish: sprat });
    change(first.server, first.room.sessionId, { type: 'rod', rodId: 'quayside-rod' });
    await first.server.saved();
    await first.room.leave();

    const again = await join('saving-test-key');
    expect(again.name()).toBe(name);
    expect(again.welcome.rodId).toBe('quayside-rod');
    expect(again.welcome.standing.species).toBe(1);
    await again.room.leave();
  });

  it('saves nothing for a browser with no key, or a key that is not one', async () => {
    for (const key of [undefined, 'short', 'not a key; drop table players']) {
      const before = await database.db.$count((await import('../db/schema.ts')).accounts);
      const player = await join(key);
      expect(player.welcome.standing.species).toBe(0);
      await player.room.leave();
      expect(await database.db.$count((await import('../db/schema.ts')).accounts)).toBe(before);
    }
  });

  it('gives a reloaded page back its player, though the old page’s place was still held', async () => {
    const first = await join('saving-reload');
    first.room.reconnection.enabled = false;
    const name = first.name();
    change(first.server, first.room.sessionId, { type: 'catch', fish: sprat });
    // A page that unloads closes its connection without saying goodbye.
    first.server.clients.getById(first.room.sessionId)?.leave(CloseCode.MAY_TRY_RECONNECT);
    await until(() => first.server.clients.length === 0);
    const again = await join('saving-reload');
    expect(again.name()).toBe(name);
    expect(again.welcome.standing.species).toBe(1);
    expect(again.server.state.players.size).toBe(1);
    await again.room.leave();
  });

  it('lets the same player in a second tab play, but saves only the first', async () => {
    const first = await join('saving-two-tabs');
    const second = await join('saving-two-tabs');
    expect(second.name()).not.toBe(first.name());
    change(second.server, second.room.sessionId, { type: 'catch', fish: sprat });
    await second.server.saved();
    const saved = await store.devPlayer('saving-two-tabs', 'driftwood-rod');
    expect(saved.species).toEqual([]);
    await first.room.leave();
    await second.room.leave();
  });
});
