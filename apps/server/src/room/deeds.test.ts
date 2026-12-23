import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS } from '@fishly/content';
import {
  type BagMessage,
  type BagView,
  type CaughtFish,
  type DropRoll,
  ROOM,
  ROOM_NAME,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { Refused, type SeatKey } from '../db/moving.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import type { Change } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import type { Bag, Price } from './Bag.ts';

/** Parts beside a fish, and deeds the database decides, through a real room. */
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

interface Seat {
  bag: Bag;
  saving: Promise<void>;
  deeds: Promise<void>;
}
interface Insides {
  seats: Map<string, Seat>;
  save(id: string, change: Change): void;
  show(id: string, sight: { type: 'landed'; fish: CaughtFish }): void;
  deed(
    seat: Seat,
    deed: {
      check: () => { ok: true; price: Price } | { ok: false; why: string };
      run: (store: PlayerStore, who: SeatKey) => Promise<void>;
      done: () => void;
      refused: (why: string) => void;
    },
  ): void;
}

async function join(devKey: string) {
  const { port } = server;
  const room = await new Client(`http://127.0.0.1:${port}`).joinOrCreate(ROOM_NAME, {
    look: LOOKS.starting,
    devKey,
  });
  joined.push(room);
  const views: BagView[] = [];
  room.onMessage(ROOM.bag, (message: BagMessage) => {
    if (message.type === 'bag') views.push(message.bag);
  });
  await until(() => views.length > 0);
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as Insides;
  const seat = inside.seats.get(room.sessionId);
  if (!seat) throw new Error('No seat');
  const { id: playerId } = await store.devPlayer(devKey, 'driftwood-rod');
  return { room, inside, seat, playerId, view: () => views.at(-1) as BagView };
}

const sprat: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 20,
  size: 'normal',
  value: 3,
  xp: 5,
  clean: true,
  isNew: false,
};

describe('parts beside a fish', () => {
  it('are in the bag message after the reveal, and there again after coming back', async () => {
    const page = await join('deeds-parts');
    const drops: DropRoll[] = [
      { id: 'sea-oak', since: 0, now: 0, found: true },
      { id: 'tarred-twine', since: 0, now: 1, found: false },
    ];
    const fish = { ...sprat, found: ['sea-oak'] };
    page.inside.save(page.room.sessionId, { type: 'catch', fish, drops });
    expect(page.view().pouch).toEqual({});
    page.inside.show(page.room.sessionId, { type: 'landed', fish });
    await until(() => page.view().pouch['sea-oak'] === 1);
    expect(page.view().since).toEqual({ 'sea-oak': 0, 'tarred-twine': 1 });
    await page.room.leave();
    const again = await join('deeds-parts');
    expect(again.view().pouch).toEqual({ 'sea-oak': 1 });
    expect(again.view().since).toEqual({ 'sea-oak': 0, 'tarred-twine': 1 });
  });
});

describe('a deed', () => {
  const PRICE: Price = { coins: 60, stock: { 'sea-oak': 2 } };
  /** Pays the price and nothing else, as every deed begins. */
  const pay = (store_: PlayerStore, who: SeatKey) =>
    store_.changeCoins(who, -60, 'test').then(() => {});

  async function rich(devKey: string, coins: number) {
    const { id } = await store.devPlayer(devKey, 'driftwood-rod');
    await store.pay(id, { coins, xp: 0, stock: { 'sea-oak': 4 } }, 'test');
    return join(devKey);
  }

  it('takes its price out of memory before the database has answered', async () => {
    const { inside, seat, playerId } = await rich('deeds-price', 100);
    const heard: string[] = [];
    inside.deed(seat, {
      check: () => ({ ok: true, price: PRICE }),
      run: async (...asked) => {
        // In the meantime the coins are not there to be spent.
        expect(seat.bag.coins).toBe(40);
        expect(seat.bag.pouch.count('sea-oak')).toBe(2);
        await pay(...asked);
      },
      done: () => heard.push('done'),
      refused: (why) => heard.push(why),
    });
    await seat.deeds;
    expect(heard).toEqual(['done']);
    expect((await store.load(playerId)).coins).toBe(40);
  });

  it('puts the price back and says why when the database refuses, and the page stays open', async () => {
    const { inside, seat, room } = await rich('deeds-refused', 100);
    const heard: string[] = [];
    inside.deed(seat, {
      check: () => ({ ok: true, price: PRICE }),
      run: async () => {
        throw new Refused('coins');
      },
      done: () => heard.push('done'),
      refused: (why) => heard.push(why),
    });
    await seat.deeds;
    expect(heard).toEqual(['coins']);
    expect(seat.bag.coins).toBe(100);
    expect(seat.bag.pouch.count('sea-oak')).toBe(4);
    expect(room.connection.isOpen).toBe(true);
  });

  it('waits for the one before it, and is checked only when its turn comes', async () => {
    const { inside, seat, playerId } = await rich('deeds-two', 100);
    const heard: string[] = [];
    for (const name of ['first', 'second']) {
      inside.deed(seat, {
        check: () =>
          seat.bag.coins >= 60 ? { ok: true, price: PRICE } : { ok: false, why: 'too poor' },
        run: pay,
        done: () => heard.push(name),
        refused: (why) => heard.push(why),
      });
    }
    await seat.deeds;
    expect(heard).toEqual(['first', 'too poor']);
    expect((await store.load(playerId)).coins).toBe(40);
    expect(seat.bag.coins).toBe(40);
  });

  it('closes the page when something is broken, so that it starts again from the save', async () => {
    const { inside, seat, room } = await rich('deeds-broken', 100);
    inside.deed(seat, {
      check: () => ({ ok: true, price: PRICE }),
      run: async () => {
        throw new Error('The database is gone');
      },
      done: () => {},
      refused: () => {},
    });
    await until(() => !room.connection.isOpen);
  });

  it('never begins once its player has left, and costs nothing', async () => {
    const { inside, seat, room, playerId } = await rich('deeds-left', 100);
    let ran = false;
    await room.leave();
    await until(() => !inside.seats.has(room.sessionId));
    inside.deed(seat, {
      check: () => ({ ok: true, price: PRICE }),
      run: async () => {
        ran = true;
      },
      done: () => {},
      refused: () => {},
    });
    await seat.deeds;
    expect(ran).toBe(false);
    expect((await store.load(playerId)).coins).toBe(100);
  });
});
