import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { ALTAR, DUSKQUILL_RULES, ENCHANTS, INSIDE_ROOMS, LOOKS, RELICS } from '@fishly/content';
import {
  type AltarMessage,
  type AltarRequest,
  type BagMessage,
  type BagView,
  GROTTO_AT,
  type HallMessage,
  type Move,
  ROOM,
  ROOM_NAME,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { altarDrawn, ledger, rodEnchants, stock, stockLog } from '../db/schema.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import type { Altar } from './Altar.ts';
import type { Bag } from './Bag.ts';
import type { IslandState } from './IslandState.ts';
import type { Placed } from './movement.ts';
import type { School } from './School.ts';

/** The altar under Tidelight Knoll, through a real room, into a database in memory. */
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

const ROD = 'driftwood-rod';
const NIGHT = 22;
const NOON = 12;
const below = ({ x, z }: { x: number; z: number }) => ({ x: GROTTO_AT.x + x, z: GROTTO_AT.z + z });
const { way, candle, lantern, grotto } = ALTAR;
const PLAIN = ENCHANTS.filter(({ pool }) => pool === 'plain').length;

interface Seat {
  bag: Bag;
  altar: Altar;
  placed: Placed;
  inside?: unknown;
  deeds: Promise<void>;
  saving: Promise<void>;
}
interface Inside {
  seats: Map<string, Seat>;
  state: IslandState;
}

/** Joins as a stand-in who stands at the arch of the shrine, past level 100 unless told otherwise. */
async function join(devKey: string, { coins = 1_000_000, xp = 5_000_000, relics = 0 } = {}) {
  const { id: playerId } = await store.devPlayer(devKey, ROD);
  const held = Object.fromEntries(RELICS.map(({ id }) => [id, relics]));
  await store.pay(playerId, { coins, xp, stock: held }, 'test');
  const room = await new Client(`http://127.0.0.1:${server.port}`).joinOrCreate(ROOM_NAME, {
    look: LOOKS.starting,
    devKey,
  });
  joined.push(room);
  const views: BagView[] = [];
  const heard: AltarMessage[] = [];
  const moves: Move[] = [];
  const halls: HallMessage[] = [];
  room.onMessage(ROOM.bag, (message: BagMessage) => {
    if (message.type === 'bag') views.push(message.bag);
  });
  room.onMessage(ROOM.altar, (message: AltarMessage) => heard.push(message));
  room.onMessage(ROOM.move, (message: Move) => moves.push(message));
  room.onMessage(ROOM.hall, (message: HallMessage) => halls.push(message));
  await until(() => views.length > 0);
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as Inside;
  const seat = inside.seats.get(room.sessionId);
  if (!seat) throw new Error('No seat');
  inside.state.paused = true;
  inside.state.hour = NIGHT;
  const stand = (at: { x: number; z: number }) => {
    seat.placed = { ...seat.placed, x: at.x, z: at.z };
  };
  stand(way);
  const ask = async (request: AltarRequest): Promise<AltarMessage | undefined> => {
    const before = heard.length;
    room.send(ROOM.altar, request);
    await until(() => heard.length > before);
    return heard.at(-1);
  };
  const goDown = async () => {
    // The room says how the pool stands on the way in, and once more with the first trip's gift.
    // Neither must pass for the answer to what is asked next.
    const told = heard.length + (seat.altar.beenBelow ? 1 : 2);
    room.send(ROOM.altar, { type: 'enter' });
    await until(() => seat.inside === 'grotto' && heard.length >= told);
    stand(below(grotto.stone));
  };
  const draw = (relicId: string, instead: string | null, rodId = ROD, also?: string) =>
    ask({ type: 'draw', relicId, rodId, instead, ...(also && { also }) });
  const saved = async () => {
    await seat.deeds;
    await seat.saving;
    return store.load(playerId);
  };
  const view = () => views.at(-1) as BagView;
  return {
    room,
    seat,
    inside,
    playerId,
    heard,
    moves,
    halls,
    stand,
    ask,
    goDown,
    draw,
    saved,
    view,
  };
}

describe('the way down', () => {
  it('is free the first time, with a relic from the keeper, and then costs a candle', async () => {
    const page = await join('altar-way');
    await page.goDown();
    await until(() => page.heard.some((one) => one.type === 'altar' && one.gift === ALTAR.gift));
    expect(page.view().coins).toBe(1_000_000);
    expect(page.view().pouch[ALTAR.gift]).toBe(1);
    expect(page.moves.at(-1)).toMatchObject(below(grotto.entrance));
    page.room.send(ROOM.altar, { type: 'leave' });
    await until(() => page.seat.inside === undefined);
    // Up the steps is out by the arch, and not by the aquarium's doors.
    await until(() => page.heard.at(-1)?.type === 'left');
    expect(page.moves.at(-1)?.x).toBeCloseTo(way.x);
    await page.goDown();
    expect(page.seat.bag.coins).toBe(1_000_000 - candle);
    const saved = await page.saved();
    expect(saved.coins).toBe(1_000_000 - candle);
    expect(saved.stock[ALTAR.gift]?.count).toBe(1);
    expect(saved.beenBelow).toBe(true);
    // Nobody is given the first relic twice, whatever a room believes.
    await expect(store.goBelow(page.playerId, 0, ALTAR.gift)).rejects.toThrow('owned');
  });

  it('is paid for good with the lantern', async () => {
    const page = await join('altar-lantern');
    await page.goDown();
    expect(await page.ask({ type: 'lantern' })).toEqual({ type: 'refused', problem: 'away' });
    page.stand(below(grotto.keeper));
    expect(await page.ask({ type: 'lantern' })).toMatchObject({ type: 'bought', id: lantern.id });
    expect(await page.ask({ type: 'lantern' })).toEqual({ type: 'refused', problem: 'owned' });
    page.room.send(ROOM.altar, { type: 'leave' });
    await until(() => page.seat.inside === undefined);
    await page.goDown();
    const saved = await page.saved();
    expect(saved.coins).toBe(1_000_000 - lantern.price);
    expect(saved.keys).toEqual([lantern.id]);
  });

  it('is shut to whoever is too new, elsewhere or without the coins', async () => {
    const beginner = await join('altar-new', { xp: 1_000 });
    expect(await beginner.ask({ type: 'enter' })).toEqual({ type: 'refused', problem: 'level' });
    const page = await join('altar-poor', { coins: candle - 1 });
    page.stand({ x: way.x + 9, z: way.z });
    expect(await page.ask({ type: 'enter' })).toEqual({ type: 'refused', problem: 'away' });
    page.stand(way);
    await page.goDown();
    page.room.send(ROOM.altar, { type: 'leave' });
    // Heard as well, or on a busy computer it passes for the answer to what is asked next.
    await until(() => page.heard.at(-1)?.type === 'left');
    expect(await page.ask({ type: 'enter' })).toEqual({ type: 'refused', problem: 'coins' });
  });

  it('is not the way out of an aquarium hall, nor is a cast made down there', async () => {
    const page = await join('altar-hall');
    await page.goDown();
    page.room.send(ROOM.hall, { type: 'leave' });
    page.room.send(ROOM.hall, { type: 'enter' });
    const said: unknown[] = [];
    page.room.onMessage(ROOM.fishing, (message: unknown) => said.push(message));
    page.room.send(ROOM.fishing, { type: 'cast', ...page.seat.placed, power: 1 });
    await until(() => said.some((one) => (one as { type: string }).type === 'refused'));
    expect(page.seat.inside).toBe('grotto');
    expect(page.inside.state.players.get(page.room.sessionId)?.inside).toBe('grotto');
    // Walking there is walking on its own floor: past its wall the room puts them back.
    page.room.send(ROOM.move, { ...below({ x: 30, z: 0 }), facing: 0 });
    await pause(150);
    expect(page.seat.placed.x).toBeLessThan(GROTTO_AT.x + 7);
  });
});

describe('a relic', () => {
  it('puts one enchant on the rod in hand, for good, with the next in its place', async () => {
    const page = await join('altar-draw', { relics: 3 });
    await page.goDown();
    const first = await page.draw('clay-relic', null);
    if (first?.type !== 'drew') throw new Error(JSON.stringify(first));
    expect(ENCHANTS.find(({ id }) => id === first.enchantId)?.pool).toBe('plain');
    expect(page.view().enchants).toEqual({ [ROD]: { first: first.enchantId } });
    // Somebody who was shown a bare rod is asked again first.
    expect(await page.draw('clay-relic', null)).toEqual({ type: 'refused', problem: 'changed' });
    expect(page.seat.bag.pouch.count('clay-relic')).toBe(3);
    const second = await page.draw('silver-relic', first.enchantId);
    if (second?.type !== 'drew') throw new Error(JSON.stringify(second));
    expect(second.instead).toBe(first.enchantId);
    const star = await page.draw('star-relic', null);
    if (star?.type !== 'drew') throw new Error(JSON.stringify(star));
    const worn = { first: second.enchantId, second: star.enchantId };
    const saved = await page.saved();
    expect(saved.enchants).toEqual({ [ROD]: worn });
    expect(new Set(saved.drawn)).toEqual(
      new Set([first.enchantId, second.enchantId, star.enchantId]),
    );
    expect(saved.stock['clay-relic']?.count).toBe(3);
    expect(page.seat.altar.on(ROD)).toHaveLength(2);
    // Others see the sparks of a strong one.
    expect(page.inside.state.players.get(page.room.sessionId)?.glow).toBe(second.enchantId);
  });

  it('of the castle fills both slots of a rod that has two from an old save, by day, after its lesson', async () => {
    const before = await join('altar-castle', { xp: 60_000_000, relics: 2 });
    await before.goDown();
    const old = await before.draw('silver-relic', null);
    const star = await before.draw('star-relic', null);
    if (old?.type !== 'drew' || star?.type !== 'drew') throw new Error('nothing drawn');
    // At the old stone it is not taken at all.
    expect(await before.draw('unwritten-relic', old.enchantId)).toMatchObject({ type: 'refused' });
    await before.saved();
    await before.room.leave();

    const page = await join('altar-castle', { coins: 0, xp: 0 });
    const { school } = page.inside as unknown as { school: School };
    page.inside.state.hour = NOON;
    expect(page.view().enchants).toEqual({
      [ROD]: { first: old.enchantId, second: star.enchantId },
    });
    const { table } = DUSKQUILL_RULES.school;
    const sea = INSIDE_ROOMS.find(({ room }) => room.id === table.room)?.sea;
    if (!sea) throw new Error('No room');
    page.stand({ x: sea.x + table.x, z: sea.z + table.z });
    expect(await page.draw('unwritten-relic', old.enchantId)).toMatchObject({ type: 'refused' });
    school.force(page.seat as never, ['signs']);
    expect(await page.draw('unwritten-relic', old.enchantId)).toMatchObject({ type: 'refused' });
    school.force(page.seat as never, ['signs', 'unwritten']);
    const held = page.seat.bag.pouch.count('unwritten-relic');
    // Whoever was not shown that both would go is asked again first.
    expect(await page.draw('unwritten-relic', old.enchantId)).toMatchObject({ problem: 'changed' });
    const high = await page.draw('unwritten-relic', old.enchantId, ROD, star.enchantId);
    if (high?.type !== 'drew') throw new Error(JSON.stringify(high));
    expect(ENCHANTS.find(({ id }) => id === high.enchantId)?.pool).toBe('unwritten');
    expect(page.seat.bag.pouch.count('unwritten-relic')).toBe(held - 1);
    // Both are gone, on the rod and in the save.
    const saved = await page.saved();
    expect(saved.enchants[ROD]?.first).toBe(high.enchantId);
    expect(saved.enchants[ROD]?.second).toBeUndefined();
    // A plain one after it leaves only that.
    const plain = await page.draw('clay-relic', high.enchantId);
    if (plain?.type !== 'drew') throw new Error(JSON.stringify(plain));
    expect((await page.saved()).enchants[ROD]).toEqual({ first: plain.enchantId });
  }, 60_000);

  it('is taken only at the stone, by night, by somebody who has one and the level for it', async () => {
    const page = await join('altar-refused', { xp: 400_000 });
    await page.goDown();
    expect(await page.draw('silver-relic', null)).toEqual({ type: 'refused', problem: 'relic' });
    expect(await page.draw('star-relic', null)).toEqual({ type: 'refused', problem: 'level' });
    expect(await page.draw('pebble', null)).toEqual({ type: 'refused', problem: 'unknown' });
    expect(await page.draw('clay-relic', null, 'reefheart-rod')).toEqual({
      type: 'refused',
      problem: 'changed',
    });
    page.stand(below(grotto.entrance));
    expect(await page.draw('clay-relic', null)).toEqual({ type: 'refused', problem: 'away' });
    page.stand(below(grotto.stone));
    page.inside.state.hour = NOON;
    expect(await page.draw('clay-relic', null)).toEqual({ type: 'refused', problem: 'asleep' });
    page.inside.state.hour = NIGHT;
    expect(page.view().pouch['clay-relic']).toBe(1);
    expect((await page.draw('clay-relic', null))?.type).toBe('drew');
  });

  it('asked for twice in one moment is spent once', async () => {
    const page = await join('altar-twice');
    await page.goDown();
    const request = { type: 'draw', relicId: 'clay-relic', rodId: ROD, instead: null };
    page.room.send(ROOM.altar, request);
    page.room.send(ROOM.altar, request);
    await until(() => page.heard.some((one) => one.type === 'refused'));
    expect(page.heard.filter((one) => one.type === 'drew')).toHaveLength(1);
    const saved = await page.saved();
    expect(saved.stock['clay-relic']?.count).toBe(0);
    expect(saved.drawn).toHaveLength(1);
  });

  it('comes from a pool that empties before anything comes again, over a new visit too', async () => {
    const page = await join('altar-round', { relics: PLAIN + 1 });
    await page.goDown();
    let worn: string | null = null;
    const came: string[] = [];
    for (let i = 0; i <= PLAIN; i++) {
      const drew: AltarMessage | undefined = await page.draw('clay-relic', worn);
      if (drew?.type !== 'drew') throw new Error(JSON.stringify(drew));
      worn = drew.enchantId;
      came.push(worn);
      if (i === PLAIN - 1) expect((await page.saved()).drawn).toHaveLength(PLAIN);
    }
    expect(new Set(came.slice(0, PLAIN)).size).toBe(PLAIN);
    // The next round has begun, with one of it drawn.
    expect((await page.saved()).drawn).toEqual([worn]);
    const rows = await database.db
      .select()
      .from(altarDrawn)
      .where(eq(altarDrawn.playerId, page.playerId));
    expect(rows).toHaveLength(1);
  }, 20_000);

  it('changes nothing in the room when the database refuses', async () => {
    const page = await join('altar-no', { relics: 2 });
    await page.goDown();
    await page.saved();
    // Another server spent them.
    await database.db.update(stock).set({ count: 0 }).where(eq(stock.playerId, page.playerId));
    const coins = page.seat.bag.coins;
    expect(await page.draw('clay-relic', null)).toEqual({ type: 'refused', problem: 'parts' });
    expect(page.seat.bag.pouch.count('clay-relic')).toBe(3);
    expect(page.seat.bag.coins).toBe(coins);
    expect(page.view().enchants).toEqual({});
    const rows = await database.db
      .select()
      .from(rodEnchants)
      .where(eq(rodEnchants.playerId, page.playerId));
    expect(rows).toEqual([]);
  });
});

describe('the keeper', () => {
  it('sells the relics that are for sale, and every count and coin adds up', async () => {
    const page = await join('altar-shop');
    await page.goDown();
    page.stand(below(grotto.keeper));
    const buy = (relicId: string, count: number) => page.ask({ type: 'buy', relicId, count });
    expect(await buy('clay-relic', 2)).toEqual({ type: 'bought', id: 'clay-relic', count: 2 });
    expect(await buy('silver-relic', 1)).toMatchObject({ type: 'bought' });
    expect(await buy('star-relic', 1)).toEqual({ type: 'refused', problem: 'unknown' });
    expect(await buy('silver-relic', 20)).toMatchObject({ type: 'bought' });
    expect(await buy('silver-relic', 20)).toEqual({ type: 'refused', problem: 'coins' });
    const saved = await page.saved();
    expect(saved.stock['clay-relic']?.count).toBe(3);
    const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, page.playerId));
    expect(lines.reduce((sum, { change }) => sum + change, 0)).toBe(saved.coins);
    const log = await database.db
      .select()
      .from(stockLog)
      .where(eq(stockLog.playerId, page.playerId));
    for (const [id, { count }] of Object.entries(saved.stock)) {
      const changes = log.filter(({ contentId }) => contentId === id);
      expect(changes.reduce((sum, { change }) => sum + change, 0)).toBe(count);
    }
  });
});
