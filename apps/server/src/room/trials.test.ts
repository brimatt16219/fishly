import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS, TOWNSFOLK, WORLD_RULES } from '@fishly/content';
import {
  newQuest,
  type QuestMessage,
  type QuestRequest,
  ROOM,
  ROOM_NAME,
  type ServerMessage,
  type TrialEnd,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import type { FishingHost } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { SPAWN } from './movement.ts';
import { walkSteps } from './testWalk.ts';

/** Trials and exams through a real room connection. How one is judged: `fishing/trials.test.ts`. */
let database: OpenDatabase;
let store: PlayerStore;
let server: GameServer;
const joined: Room[] = [];

beforeAll(async () => {
  database = await openDatabase();
  store = new PlayerStore(database.db);
  server = await startGameServer({ port: 0, devTools: true, store });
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

interface Trying {
  ended(as: TrialEnd): void;
}

async function join(devKey: string) {
  const room = await new Client(`http://127.0.0.1:${server.port}`).joinOrCreate(ROOM_NAME, {
    look: LOOKS.starting,
    devKey,
  });
  joined.push(room);
  const told: QuestMessage[] = [];
  const fished: ServerMessage[] = [];
  room.onMessage(ROOM.quest, (message: QuestMessage) => told.push(message));
  room.onMessage(ROOM.fishing, (message: ServerMessage) => fished.push(message));
  room.onMessage(ROOM.bag, () => undefined);
  await until(() => told.some(({ type }) => type === 'quests'));
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    seats: Map<string, { host: FishingHost }>;
    saved(): Promise<void>;
  };
  let walked = { x: SPAWN.x, z: SPAWN.z };
  const refused = () => told.flatMap((one) => (one.type === 'refused' ? [one] : []));
  return {
    room,
    fished,
    inside,
    refused,
    send: (request: QuestRequest) => room.send(ROOM.quest, request),
    record: (quest: string) =>
      told
        .flatMap((one) => (one.type === 'quests' ? [one.quests] : []))
        .at(-1)
        ?.find((one) => one.quest === quest),
    walkTo: async (id: string) => {
      const person = TOWNSFOLK.people.find((one) => one.id === id);
      if (!person) throw new Error(`Nobody called ${id}`);
      const facing = (person.turn * Math.PI) / 180;
      const to = {
        x: person.x + Math.sin(facing) * 1.6,
        z: person.z + Math.cos(facing) * 1.6,
      };
      for (const spot of walkSteps(walked, to, WORLD_RULES.walkSpeed * 0.3)) {
        walked = spot;
        room.send(ROOM.move, { ...walked, facing: 0 });
        await pause(100);
      }
      await pause(150);
    },
    /** Begins a trial and has the room find that it ended so: the judging has a test of its own. */
    ends: async (quest: string, as: TrialEnd) => {
      const before = fished.filter(({ type }) => type === 'fight').length;
      room.send(ROOM.quest, { type: 'try', quest });
      await until(() => fished.filter(({ type }) => type === 'fight').length > before);
      const host = inside.seats.get(room.sessionId)?.host as unknown as {
        endTrial(as: TrialEnd): boolean;
        trying?: Trying;
      };
      expect(host.trying).toBeDefined();
      host.endTrial(as);
      await pause(100);
      await inside.saved();
    },
  };
}

const TRIAL = 'hands-in-your-pockets';

describe('trials in the room', () => {
  it('begin only beside whoever holds them, and only for a quest in hand', async () => {
    const player = await store.devPlayer('trial-far', 'driftwood-rod');
    const page = await join('trial-far');
    page.send({ type: 'try', quest: TRIAL });
    await until(() => page.refused().length === 1);
    await page.room.leave();
    await store.setQuest(player.id, newQuest(TRIAL));
    const again = await join('trial-far');
    again.send({ type: 'try', quest: TRIAL });
    await until(() => again.refused().length === 1);
    expect(again.refused()[0]).toMatchObject({ problem: 'away' });
    // No page can say that it passed.
    again.room.send(ROOM.quest, { type: 'passed', person: 'bascombe' });
    again.room.send(ROOM.quest, { type: 'tell', quest: TRIAL });
    await pause(200);
    expect(again.record(TRIAL)).toMatchObject({ step: 0, done: false });
    expect(again.fished.some(({ type }) => type === 'fight')).toBe(false);
    await again.room.leave();
  }, 60_000);

  it('cost nothing when lost, pay once when passed, and go on for nothing', async () => {
    const player = await store.devPlayer('trial-pays', 'driftwood-rod');
    await store.setQuest(player.id, newQuest(TRIAL));
    const page = await join('trial-pays');
    await page.walkTo('bascombe');
    const before = await store.load(player.id);
    await page.ends(TRIAL, 'broke');
    await page.ends(TRIAL, 'lost');
    expect(page.record(TRIAL)).toMatchObject({ done: false });
    expect((await store.load(player.id)).coins).toBe(before.coins);
    await page.ends(TRIAL, 'passed');
    await until(() => page.record(TRIAL)?.done === true);
    const paid = await store.load(player.id);
    // The rod is given by the tale that comes after it.
    expect(paid.rods).not.toContain('latelight-rod');
    expect(paid.coins).toBeGreaterThan(before.coins);
    await page.ends(TRIAL, 'passed');
    const twice = await store.load(player.id);
    expect(twice.coins).toBe(paid.coins);
    expect(twice.rods).toEqual(paid.rods);
    await page.room.leave();
  }, 60_000);

  it('want the rod of an exam in the hand', async () => {
    const player = await store.devPlayer('trial-exam', 'driftwood-rod');
    await store.setQuest(player.id, { ...newQuest('exam-quayside'), step: 1 });
    const page = await join('trial-exam');
    await page.walkTo('ambrose');
    page.send({ type: 'try', quest: 'exam-quayside' });
    await until(() => page.refused().length === 1);
    expect(page.refused()[0]).toMatchObject({ problem: 'rod' });
    await page.room.leave();
  }, 60_000);
});
