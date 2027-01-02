import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import {
  LOOKS,
  ONCE_GIFTS,
  onQuay,
  QUESTS,
  type QuestTask,
  TOWNSFOLK,
  WORLD_RULES,
} from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  averageGrams,
  type BagMessage,
  type CaughtFish,
  newQuest,
  type QuestMessage,
  type QuestRequest,
  ROOM,
  ROOM_NAME,
  saleValue,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { ledger } from '../db/schema.ts';
import type { Change, Sight } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { SPAWN } from './movement.ts';
import { Quests } from './Quests.ts';
import { spotNear, walkSteps } from './testWalk.ts';

/** Quests through a real room connection, into a database in memory. */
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

/** Not one of the records that days and rounds keep beside the quests. */
const isQuest = ({ quest }: { quest: string }) => QUESTS.some(({ id }) => id === quest);
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(test: () => boolean, ms = 5000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error('Timed out');
    await pause(10);
  }
}

const sprat: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 40,
  size: 'normal',
  value: 0,
  xp: 5,
  clean: true,
  isNew: false,
};

type Of<T extends QuestMessage['type']> = Extract<QuestMessage, { type: T }>;

async function join(devKey: string) {
  const room = await new Client(endpoint).joinOrCreate(ROOM_NAME, { look: LOOKS.starting, devKey });
  joined.push(room);
  const told: QuestMessage[] = [];
  const bag: BagMessage[] = [];
  room.onMessage(ROOM.quest, (message: QuestMessage) => told.push(message));
  room.onMessage(ROOM.bag, (message: BagMessage) => bag.push(message));
  const all = <T extends QuestMessage['type']>(type: T) =>
    told.filter((message): message is Of<T> => message.type === type);
  await until(() => all('quests').length > 0);
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    save(id: string, change: Change): void;
    show(id: string, sight: Sight): void;
    saved(): Promise<void>;
  };
  let walked = { x: SPAWN.x, z: SPAWN.z };
  return {
    room,
    told,
    bag,
    all,
    inside,
    record: (quest: string) =>
      all('quests')
        .at(-1)
        ?.quests.find((one) => one.quest === quest),
    asked: (person: string) =>
      all('quests')
        .at(-1)
        ?.requests.find((one) => one.person === person),
    walkTo: async (to: { x: number; z: number }) => {
      for (const spot of walkSteps(walked, to, WORLD_RULES.walkSpeed * 0.3)) {
        walked = spot;
        room.send(ROOM.move, { ...walked, facing: 0 });
        await pause(100);
      }
      await pause(150);
    },
    /** Asks, and waits for the room to have answered. */
    ask: async (request: QuestRequest) => {
      const before = all('quests').length + all('refused').length + all('puzzle').length;
      room.send(ROOM.quest, request);
      await until(
        () => all('quests').length + all('refused').length + all('puzzle').length > before,
      );
      await pause(50);
    },
    /** The fish in the bag, as the page was last told. */
    fish: () => {
      const last = bag.filter((message) => message.type === 'bag').at(-1);
      return last?.type === 'bag' ? last.bag.fish : [];
    },
    land: (fish: CaughtFish, rod = 'driftwood-rod') => {
      const water = {
        rod,
        area: 'lanternquay',
        habitat: 'harbour',
        time: 'day',
        weather: 'clear',
      } as const;
      inside.save(room.sessionId, { type: 'catch', fish, water });
      inside.show(room.sessionId, { type: 'landed', fish });
    },
    coins: () => {
      const last = bag.filter((message) => message.type === 'bag').at(-1);
      return last?.type === 'bag' ? last.bag.coins : undefined;
    },
  };
}

/** In front of somebody, where they look. */
const beside = (id: string) => {
  const person = TOWNSFOLK.people.find((one) => one.id === id);
  if (!person) throw new Error(`Nobody called ${id}`);
  const { x, z, turn } = person;
  const facing = (turn * Math.PI) / 180;
  return { x: x + Math.sin(facing) * 1.6, z: z + Math.cos(facing) * 1.6 };
};
const questOf = (id: string) => {
  const quest = QUESTS.find((one) => one.id === id);
  if (!quest) throw new Error(`No quest ${id}`);
  return quest;
};
const taskOf = <T extends QuestTask['by']>(id: string, step: number, by: T) => {
  const task = questOf(id).steps[step]?.task;
  if (task?.by !== by) throw new Error(`Step ${step} of ${id} is not to ${by}`);
  return task as Extract<QuestTask, { by: T }>;
};

describe.concurrent('quests in the room', () => {
  it('lets a quest be given up and begun again, but not once fish were given for it', async () => {
    const player = await store.devPlayer('quest-quits', 'driftwood-rod');
    const at = (quest: string, step: number) =>
      store.setQuest(player.id, { ...newQuest(quest), step, count: step === 0 ? 2 : 0 });
    await at('what-the-tide-took', 0);
    await at('the-long-rope', 1);
    await at('the-second-bell', 0);
    const page = await join('quest-quits');

    // From wherever they stand, and it is gone for good.
    await page.ask({ type: 'giveUp', quest: 'what-the-tide-took' });
    expect(page.all('gaveUp')).toEqual([{ type: 'gaveUp', quest: 'what-the-tide-took' }]);
    expect(page.record('what-the-tide-took')).toBeUndefined();
    await page.ask({ type: 'giveUp', quest: 'what-the-tide-took' });
    expect(page.all('refused').at(-1)?.problem).toBe('unknown');
    for (const quest of ['the-long-rope', 'the-second-bell']) {
      await page.ask({ type: 'giveUp', quest });
      expect(page.all('refused').at(-1)?.problem).toBe('kept');
      expect(page.record(quest)).toBeDefined();
    }
    expect(page.all('gaveUp')).toHaveLength(1);
    await page.inside.saved();
    // Beside them stands the record of the day's finds on the shore, which is no quest.
    const quests = (await store.load(player.id)).quests.filter(isQuest);
    expect(quests.map(({ quest }) => quest).sort()).toEqual(['the-long-rope', 'the-second-bell']);

    // Nell has it to give again, from its beginning.
    await page.walkTo(beside('nell'));
    await page.ask({ type: 'take', quest: 'what-the-tide-took' });
    expect(page.record('what-the-tide-took')).toMatchObject({ step: 0, count: 0, found: [] });
    await page.inside.saved();
    expect((await store.load(player.id)).quests.filter(isQuest)).toHaveLength(3);
  }, 30_000);

  it('takes fish for a quest, pays once and saves it all', async () => {
    const player = await store.devPlayer('quest-petra', 'driftwood-rod');
    const page = await join('quest-petra');
    const quest = questOf('supper-for-six');
    const { count } = taskOf(quest.id, 0, 'bring');

    // From across the island nobody hears.
    await page.ask({ type: 'take', quest: 'the-shy-pond' });
    expect(page.all('refused').at(-1)?.problem).toBe('away');
    expect(page.record('the-shy-pond')).toBeUndefined();

    await page.walkTo(beside('petra'));
    await page.ask({ type: 'take', quest: quest.id });
    expect(page.record(quest.id)).toMatchObject({ step: 0, done: false });

    for (let i = 1; i < count; i++) page.land({ ...sprat, grams: 30 + i });
    page.land({ ...sprat, shiny: true });
    await page.ask({ type: 'tell', quest: quest.id });
    // The Shiny one is not for supper.
    expect(page.all('refused').at(-1)?.problem).toBe('fish');
    page.land(sprat);
    await page.ask({ type: 'tell', quest: quest.id });
    expect(page.record(quest.id)?.done).toBe(true);
    expect(page.all('done')).toEqual([
      { type: 'done', quest: quest.id, coins: quest.prize.coins, xp: quest.prize.xp },
    ]);
    await until(() => page.coins() === quest.prize.coins);

    // Asked again, it is over.
    await page.ask({ type: 'tell', quest: quest.id });
    await page.ask({ type: 'take', quest: quest.id });
    expect(page.all('done')).toHaveLength(1);

    await page.inside.saved();
    const saved = await store.load(player.id);
    expect(saved.coins).toBe(quest.prize.coins);
    expect(saved.fish).toHaveLength(1);
    // Beside it only records, such as what the jobs of the rod have come to.
    const quests = saved.quests.filter(isQuest);
    expect(quests).toMatchObject([{ quest: quest.id, done: true }]);
    expect(saved.xp).toBe(sprat.xp * (count + 1) + quest.prize.xp);
    await page.room.leave();
  }, 60_000);

  it('would like one of three fish, pays for a fresh one, and thinks of others', async () => {
    const player = await store.devPlayer('quest-asks', 'driftwood-rod');
    const page = await join('quest-asks');
    await page.walkTo(beside('petra'));
    // All there is in the harbour, before anybody asked.
    const common = CONTENT.fish.filter(
      ({ area, rarity }) => area === 'lanternquay' && ['common', 'uncommon'].includes(rarity),
    );
    for (const { id } of common) page.land({ ...sprat, fishId: id });
    await pause(20);
    await page.ask({ type: 'request', person: 'petra' });
    const wants = page.asked('petra')?.wants ?? [];
    expect(new Set(wants.map(({ fish }) => fish)).size).toBe(3);
    for (const { fish, coins } of wants) {
      expect(common.map(({ id }) => id)).toContain(fish);
      expect(coins).toBeGreaterThan(0);
    }
    const [, wish] = wants;
    if (!wish) throw new Error('Petra asked for nothing');

    // None of those will do: they were landed before.
    await page.ask({ type: 'deliver', person: 'petra', fish: wish.fish });
    expect(page.all('refused').at(-1)?.problem).toBe('fish');
    page.land({ ...sprat, fishId: wish.fish });
    await page.ask({ type: 'deliver', person: 'petra', fish: wish.fish });
    expect(page.all('paid')).toMatchObject([{ person: 'petra', coins: wish.coins }]);
    expect(page.asked('petra')).toMatchObject({ wants: [], done: 1 });
    // Nor will a second, before they have said what they would like next.
    page.land({ ...sprat, fishId: wish.fish });
    await page.ask({ type: 'deliver', person: 'petra', fish: wish.fish });
    expect(page.all('refused').at(-1)?.problem).toBe('fish');
    await page.ask({ type: 'request', person: 'petra' });
    expect(page.asked('petra')?.wants).toHaveLength(3);

    await page.inside.saved();
    const saved = await store.load(player.id);
    expect(saved.coins).toBe(wish.coins);
    expect(saved.requests).toMatchObject([{ person: 'petra', done: 1 }]);
    expect(saved.requests[0]?.wants).toHaveLength(3);
    await page.room.leave();
  }, 60_000);

  it('finds things only by standing at them, and keeps them over a new visit', async () => {
    const player = await store.devPlayer('quest-finds', 'driftwood-rod');
    const { spots, reach } = taskOf('what-the-tide-took', 0, 'find');
    await store.setQuest(player.id, {
      quest: 'what-the-tide-took',
      step: 0,
      count: 0,
      found: spots.slice(1).map(({ id }) => id),
      done: false,
    });
    const [last] = spots;
    if (!last) throw new Error('No spots');
    const page = await join('quest-finds');
    expect(page.record('what-the-tide-took')?.found).toHaveLength(spots.length - 1);
    await page.ask({ type: 'use', quest: 'what-the-tide-took', spot: last.id });
    expect(page.all('refused').at(-1)?.problem).toBe('away');
    await page.walkTo(spotNear(last, reach));
    await page.ask({ type: 'use', quest: 'what-the-tide-took', spot: last.id });
    expect(page.record('what-the-tide-took')).toMatchObject({ step: 1, found: [] });
    expect(page.all('step')).toHaveLength(1);
    await page.room.leave();
  }, 60_000);

  it('gives the thing a quest is the way to', async () => {
    const player = await store.devPlayer('quest-prize', 'driftwood-rod');
    await store.setQuest(player.id, {
      quest: 'the-shy-pond',
      step: 1,
      count: 0,
      found: [],
      done: false,
    });
    const page = await join('quest-prize');
    await page.walkTo(beside('pip'));
    await page.ask({ type: 'tell', quest: 'the-shy-pond' });
    await until(() => page.bag.some((message) => message.type === 'earned'));
    await page.inside.saved();
    expect((await store.load(player.id)).bobbers).toEqual(['folded-fish']);
    await page.room.leave();
  }, 60_000);

  it('gives nothing twice for a quest that another server has ended since', async () => {
    const player = await store.devPlayer('quest-twice', 'driftwood-rod');
    const { id, prize } = questOf('the-shy-pond');
    const last = { quest: id, step: 1, count: 0, found: [], done: false };
    await store.setQuest(player.id, last);
    const page = await join('quest-twice');
    // For a moment two servers may both have the player, as a new version takes over.
    await store.setQuest(player.id, { ...last, step: 2, done: true }, { pay: prize });
    await store.give(player.id, [{ kind: 'bobber', id: 'folded-fish' }]);
    const complaints = vi.spyOn(console, 'error').mockImplementation(() => {});
    await page.walkTo(beside('pip'));
    await page.ask({ type: 'tell', quest: id });
    await page.inside.saved();
    expect(complaints).toHaveBeenCalledTimes(1);
    complaints.mockRestore();
    const saved = await store.load(player.id);
    expect(saved.bobbers).toEqual(['folded-fish']);
    expect(saved).toMatchObject({ coins: prize.coins, xp: prize.xp });
    const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, player.id));
    expect(lines).toHaveLength(1);
    await page.room.leave();
  }, 60_000);

  it('gives what is given once a single time, however often it is asked for', async () => {
    const player = await store.devPlayer('quest-gift', 'driftwood-rod');
    const [gift] = ONCE_GIFTS;
    if (!gift?.gives.bait) throw new Error('No gift with bait');
    const { id, person, gives } = gift;
    const giver = TOWNSFOLK.people.find((one) => one.id === person);
    if (!giver) throw new Error(`Nobody called ${person}`);
    const by = spotNear(giver, 2);
    const page = await join('quest-gift');
    // Not from across the island, and not to somebody it is not for yet.
    await page.ask({ type: 'gift', gift: id });
    expect(page.all('refused').at(-1)?.problem).toBe('away');
    await page.walkTo(by);
    await page.ask({ type: 'gift', gift: id });
    expect(page.all('refused').at(-1)?.problem).toBe('unknown');
    await page.ask({ type: 'gift', gift: 'the-moon' });
    expect(page.all('refused').at(-1)?.problem).toBe('unknown');
    await page.room.leave();

    const start = { ...newQuest('a-start'), count: 1 };
    await store.setQuest(player.id, start, { pay: { coins: 0, xp: 20_000 } });
    const had = await store.load(player.id);
    const again = await join('quest-gift');
    await again.walkTo(by);
    for (let i = 0; i < 5; i++) again.room.send(ROOM.quest, { type: 'gift', gift: id });
    await until(() => again.all('refused').length === 4);
    expect(again.all('gift')).toEqual([{ type: 'gift', gift: id, ...gives }]);
    await again.inside.saved();
    await again.room.leave();

    // Nor on another day.
    const later = await join('quest-gift');
    expect(later.all('quests').at(-1)?.gifts).toEqual([id]);
    await later.walkTo(by);
    await later.ask({ type: 'gift', gift: id });
    expect(later.all('gift')).toEqual([]);
    await later.inside.saved();
    const saved = await store.load(player.id);
    expect(saved.coins).toBe(had.coins + gives.coins);
    const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, player.id));
    expect(lines.filter(({ reason }) => reason.includes('once-gifts'))).toHaveLength(1);
    await later.room.leave();
  }, 60_000);

  it('turns a puzzle only for those asked to, and never tells the answer', async () => {
    const player = await store.devPlayer('quest-owls', 'driftwood-rod');
    const page = await join('quest-owls');
    const puzzle = CONTENT.puzzles.find(({ id }) => id === 'old-watchers');
    const piece = puzzle?.pieces.findIndex(({ id }) => id === 'market') ?? -1;
    const owl = puzzle?.pieces[piece];
    if (!puzzle || !owl) throw new Error('No owl by the market');
    await page.walkTo(spotNear(owl, puzzle.reach));
    await page.ask({ type: 'touch', puzzle: puzzle.id, piece });
    expect(page.all('refused').at(-1)?.problem).toBe('unknown');
    const shown = page.all('puzzle').find((one) => one.puzzle === puzzle.id);
    expect(shown?.state).toEqual(puzzle.pieces.map(({ turn }) => turn));
    await page.room.leave();

    await store.setQuest(player.id, {
      quest: 'the-old-watchers',
      step: 0,
      count: 0,
      found: [],
      done: false,
    });
    const again = await join('quest-owls');
    await again.walkTo(spotNear(owl, puzzle.reach));
    await again.ask({ type: 'touch', puzzle: puzzle.id, piece });
    const turned = again.all('puzzle').find((one) => one.touched === piece);
    expect(turned?.state[piece]).toBe(((owl.turn ?? 0) + 1) % 8);
    await again.room.leave();
  }, 60_000);
});

describe('steps to show, wait, gather and keep still, in the room', () => {
  const day = WORLD_RULES.dayLengthSeconds * 1000;

  it('looks at a fish and takes nothing, and waits out the days while the player is away', async () => {
    const player = await store.devPlayer('quest-shows', 'driftwood-rod');
    await store.setQuest(player.id, newQuest('still-wet'));
    const page = await join('quest-shows');
    page.land(sprat);
    page.land({ ...sprat, grams: 50, coat: 'mossback' });
    await until(() => page.fish().length === 2);
    const plain = page.fish().find(({ coat }) => !coat);
    const mossy = page.fish().find(({ coat }) => coat);
    if (!plain || !mossy) throw new Error('No fish to show');
    page.room.send(ROOM.bag, { type: 'favourite', itemId: mossy.id, on: true });
    const show = (item: string) => page.ask({ type: 'show', quest: 'still-wet', item });

    await show(mossy.id);
    expect(page.all('refused').at(-1)?.problem).toBe('away');
    page.room.send(ROOM.clock, { at: beside('corin') });
    await pause(200);
    await show(plain.id);
    expect(page.all('refused').at(-1)?.problem).toBe('other');
    await show(mossy.id);
    expect(page.record('still-wet')).toMatchObject({ step: 1 });
    // The favourite in its coat is still there, and the wait has begun.
    expect(page.fish()).toHaveLength(2);
    const since = Number(page.record('still-wet')?.found[0]);
    expect(Math.abs(Date.now() - since)).toBeLessThan(5000);
    await page.inside.saved();
    await page.room.leave();

    // Two days go by with nobody there.
    const { found } = (await store.load(player.id)).quests.find(
      ({ quest }) => quest === 'still-wet',
    ) ?? { found: [] };
    expect(found).toEqual([String(since)]);
    const waited = { ...newQuest('still-wet'), step: 1, found: [String(since - 2 * day)] };
    await store.setQuest(player.id, waited);
    const again = await join('quest-shows');
    await until(() => again.record('still-wet')?.step === 2);
    await again.room.leave();
  }, 60_000);

  it('ticks off what was gathered, in any order, and a bow only where it was asked for', async () => {
    const player = await store.devPlayer('quest-gathers', 'driftwood-rod');
    const quest = 'nobody-in-particular';
    await store.setQuest(player.id, { ...newQuest(quest), found: ['enid', 'alder'] });
    const page = await join('quest-gathers');
    page.room.send(ROOM.act, { type: 'emote', id: 'bow' });
    await pause(200);
    expect(page.record(quest)?.found).toEqual(['enid', 'alder']);
    await page.walkTo(onQuay('guilds', 0, 0));
    page.room.send(ROOM.act, { type: 'emote', id: 'bow' });
    await until(() => page.record(quest)?.found.includes('bow') ?? false);
    expect(page.all('step').at(-1)).toMatchObject({ quest, part: 'bow' });
    page.room.send(ROOM.clock, { at: beside('gideon') });
    await pause(200);
    // What is between them is a part of the step, and the step itself is nobody's.
    await page.ask({ type: 'tell', quest });
    expect(page.all('refused').at(-1)?.problem).toBe('unknown');
    await page.ask({ type: 'tell', quest, part: 'gideon' });
    expect(page.record(quest)).toMatchObject({ step: 1, found: [] });
    await page.room.leave();
  }, 60_000);

  it('counts fish on the old rod, and then a moment without a step', async () => {
    const player = await store.devPlayer('quest-still', 'driftwood-rod');
    const quest = 'the-old-stick';
    await store.setQuest(player.id, { ...newQuest(quest), count: 4 });
    const page = await join('quest-still');
    page.land(sprat, 'quayside-rod');
    await until(() => page.fish().length === 1);
    expect(page.record(quest)).toMatchObject({ step: 0, count: 4 });
    page.land(sprat, 'driftwood-rod');
    await until(() => page.record(quest)?.step === 1);
    page.room.send(ROOM.clock, { quest, step: 2 });
    const { x, z, seconds } = taskOf(quest, 2, 'still');
    page.room.send(ROOM.clock, { hour: 19 });
    page.room.send(ROOM.clock, { at: { x, z } });
    await until(() => page.record(quest)?.step === 2);
    const from = Date.now();
    await until(() => page.record(quest)?.step === 3, (seconds + 8) * 1000);
    expect(Date.now() - from).toBeGreaterThan((seconds - 3) * 1000);
    await page.room.leave();
  }, 60_000);

  it('notes whom the player has talked to and what got away, for people to remark on', async () => {
    const player = await store.devPlayer('quest-greets', 'driftwood-rod');
    await store.setQuest(player.id, newQuest('what-the-tide-took'));
    const page = await join('quest-greets');
    // Nell gave them a quest, so she is no stranger, though nobody wrote down when.
    expect(page.all('quests').at(-1)?.met).toEqual(['nell:0']);
    page.room.send(ROOM.quest, { type: 'greet', person: 'petra' });
    page.room.send(ROOM.clock, { at: beside('petra') });
    await pause(200);
    page.room.send(ROOM.quest, { type: 'greet', person: 'petra' });
    await pause(200);
    await page.inside.saved();
    await page.room.leave();
    const again = await join('quest-greets');
    const today = Math.floor(Date.now() / (24 * 60 * 60_000));
    expect(again.all('quests').at(-1)?.met).toEqual(['nell:0', `petra:${today}`]);
    expect(again.record('people-met')).toBeUndefined();
    await again.room.leave();
  }, 60_000);
});

describe('a quest that asks for a level', () => {
  const closed = CONTENT.quests.find(({ id }) => id === 'a-light-that-answers');
  const level = closed?.needs?.level ?? 0;
  const standing = (at: number) => ({ level: at, visited: ['coral-steps'], rods: [] });

  it('is not given to anybody under it, whatever their page asks', () => {
    const quests = new Quests(CONTENT, () => 1, { quests: [], requests: [] });
    expect(level).toBeGreaterThan(1);
    expect(quests.take('a-light-that-answers', standing(level - 1))).toBeUndefined();
    expect(quests.stepOf('a-light-that-answers')).toBeUndefined();
    expect(quests.take('a-light-that-answers', standing(level))).toBeDefined();
  });

  it('goes on where it was under way before it asked, and what is done stays done', () => {
    const quests = new Quests(CONTENT, () => 1, {
      quests: [
        { ...newQuest('a-light-that-answers'), step: 1 },
        { ...newQuest('supper-for-six'), done: true },
      ],
      requests: [],
    });
    expect(quests.stepOf('a-light-that-answers')?.step).toBe(closed?.steps[1]);
    expect(quests.take('supper-for-six', standing(300))).toBeUndefined();
  });
});

describe('a puzzle half solved', () => {
  const asked = (quest: string, found: string[] = []) =>
    new Quests(CONTENT, () => 1, {
      quests: [{ quest, step: quest === 'the-jugs-song' ? 1 : 0, count: 0, found, done: false }],
      requests: [],
    });
  const puzzleOf = (id: string) => {
    const puzzle = CONTENT.puzzles.find((one) => one.id === id);
    const answer = CONTENT.answers[id]?.pieces;
    if (!puzzle || !answer) throw new Error(`No puzzle ${id}`);
    return { puzzle, answer };
  };

  it('is as it was left on the next visit, to the last piece that came right', () => {
    const { puzzle, answer } = puzzleOf('old-watchers');
    const first = asked('the-old-watchers');
    const saved: string[][] = [];
    const turn = (quests: Quests, piece: number): boolean => {
      const { turned, kept } = quests.touch(puzzle, piece);
      if (kept) saved.push(kept.found);
      return turned.lit.includes(piece);
    };
    while (!turn(first, 0));
    while (!turn(first, 1));
    // Kept when a piece comes right, and not each time one is turned.
    expect(saved).toHaveLength(2);
    turn(first, 2);
    expect(saved).toHaveLength(2);

    const next = asked('the-old-watchers', saved.at(-1));
    const view = next.puzzles().find((one) => one.puzzle === puzzle.id);
    expect(view?.lit).toEqual([0, 1]);
    expect(view?.state.slice(0, 2)).toEqual(answer.slice(0, 2));
    // One turned past is wrong again, and that is kept too.
    turn(next, 0);
    expect(saved.at(-1)?.[0]).toBe(String(((answer[0] ?? 0) + 1) % 8));
  });

  it('keeps a tune as far as it was played, and nothing of one that went wrong', () => {
    const { puzzle, answer } = puzzleOf('jugs-song');
    const [one = 0, two = 0, , , last = 0] = answer;
    const first = asked('the-jugs-song');
    first.touch(puzzle, one);
    const { kept } = first.touch(puzzle, two);
    expect(kept?.found).toEqual([one, two].map(String));
    const next = asked('the-jugs-song', kept?.found);
    expect(next.puzzles().find((view) => view.puzzle === puzzle.id)?.lit).toEqual([one, two]);
    expect(next.touch(puzzle, last)).toMatchObject({
      turned: { wrong: true },
      kept: { found: [] },
    });
  });

  it('begins again if what was kept no longer fits it', () => {
    const { puzzle } = puzzleOf('old-watchers');
    const fresh = puzzle.pieces.map(({ turn }) => turn);
    for (const found of [
      ['1', '2'],
      ['9', '0', '0', '0', '0'],
      ['a', 'b', 'c', 'd', 'e'],
    ]) {
      const quests = asked('the-old-watchers', found);
      expect(quests.puzzles().find((one) => one.puzzle === puzzle.id)?.state).toEqual(fresh);
    }
  });
});

describe('what a person asks for', () => {
  const [petra] = CONTENT.requests.people;
  if (!petra) throw new Error('Nobody asks for anything');

  const where = { now: 1000, strongest: 10, heatproof: false };

  it('is three fish the player can hook, of no one season', () => {
    let seed = 0;
    for (let i = 0; i < 200; i++) {
      const quests = new Quests(CONTENT, () => seed++, {
        quests: [],
        requests: [{ person: petra.person, wants: [], done: 40, since: 0 }],
      });
      const wants = quests.ask(petra, where)?.request.wants ?? [];
      expect(new Set(wants).size).toBe(CONTENT.requests.shows);
      for (const fish of wants) {
        const species = CONTENT.fish.find(({ id }) => id === fish);
        expect(species?.area).toBe(petra.area);
        expect(species?.weight.min).toBeLessThanOrEqual(5);
        expect(CONTENT.secrets[fish]?.prefers.season).toBeUndefined();
      }
    }
  });

  it('stays the same until one of them is brought', () => {
    const quests = new Quests(CONTENT, () => 7);
    const first = quests.ask(petra, where)?.request.wants ?? [];
    expect(quests.ask(petra, { ...where, now: 9e9 })).toMatchObject({
      request: { wants: first, since: 1000 },
      isNew: false,
    });
    expect(quests.deliver(petra.person, 'no-such-fish')).toBeUndefined();
    const [one = ''] = first;
    expect(quests.deliver(petra.person, one)?.request).toMatchObject({ wants: [], done: 1 });
    expect(quests.deliver(petra.person, one)).toBeUndefined();
    const next = quests.ask(petra, { ...where, now: 2000 });
    expect(next).toMatchObject({ isNew: true, request: { since: 2000 } });
    expect(next?.request.wants).not.toContain(one);
  });

  it('is met only by what was landed since', () => {
    const quests = new Quests(CONTENT, () => 7);
    const [fish = ''] = quests.ask(petra, where)?.request.wants ?? [];
    const bag = [
      { id: 'old', landedAt: 999 },
      { id: 'saved-long-ago' },
      { id: 'new', landedAt: 1001 },
    ];
    const give = (id: string) => (id === fish ? bag : []);
    expect(quests.freshFor(petra.person, fish, give)?.id).toBe('new');
    expect([...quests.freshIn(give)]).toEqual(['new']);
    expect(quests.freshFor('tamsin', fish, give)).toBeUndefined();
  });

  it('keeps the one fish of an older save, and adds two more to choose from', () => {
    const saved = { person: petra.person, wants: ['kelp-wrasse'], done: 3, since: 0 };
    const quests = new Quests(CONTENT, () => 7, { quests: [], requests: [saved] });
    const request = quests.ask(petra, where)?.request;
    expect(request?.wants).toHaveLength(3);
    expect(request).toMatchObject({ done: 3, since: 0 });
    expect(request?.wants[0]).toBe('kelp-wrasse');
  });

  it('is worth some times what a stall gives, and no less than the least for one so rare', () => {
    const { requests, rules } = CONTENT;
    const pays = (fishId: string) => {
      const saved = { person: petra.person, wants: [fishId], done: 0, since: 0 };
      const quests = new Quests(CONTENT, () => 7, { quests: [], requests: [saved] });
      const view = quests.view(1000);
      const asked = view.type === 'quests' ? view.requests : [];
      const shown = asked.flatMap(({ wants }) => wants).find(({ fish }) => fish === fishId);
      const paid = quests.deliver(petra.person, fishId)?.pay.coins;
      // What is paid is what the page was told.
      expect(shown?.coins).toBe(paid);
      return paid;
    };
    for (const fish of CONTENT.fish) {
      const atStall = saleValue(fish.pricePerKg, averageGrams(fish, rules), rules);
      const least = requests.least[fish.rarity] ?? 0;
      expect(pays(fish.id), fish.id).toBe(Math.max(Math.round(atStall * requests.pays), least));
    }
    // Three times the 4 coins of a sprat would be less than any cast brings.
    expect(pays('dock-sprat')).toBe(requests.least.common);
  });
});
